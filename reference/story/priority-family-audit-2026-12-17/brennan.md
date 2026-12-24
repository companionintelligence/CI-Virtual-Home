# Brennan · critical script review · 17 December 2026

[Five-family table](README.md) · [All stop rows](all-stops.csv) · [All video rows](videos.csv)

Current script home: **Winthrop**. Approved review assignment: **Winthrop**. 27 tour stops and 10 series scripts reviewed, with their voiceover/post copy and derived cuts.

Most character/app pairings are plausible and grounded: Sally’s consultancy, John’s coding and house manual, Steve’s games and photos, Jean’s studies and new piano work. The most important weaknesses are the agent-to-human handoff at the piano, overlapping video-only apps, loose Habitica terminology, and uneven continuity across captions, tour and review exports.

The verdict concerns the written action, app use and known scene context. Keep means the premise can be retained; it is not a new release, hardware or geometry certification. Revise means a copy change is recommended. Verify identifies a capability, configuration or staging question that this review could not prove.

## People and facts to preserve

| Person | Role / work | Established interests and constraints |
| --- | --- | --- |
| Sally | 43; parent; consultant, runs her own small practice | Sally runs a small consultancy from the library. Her week, client folders and signed letters sit on the Core. An agent drafts replies, which Sally reads before sending. |
| John | 45; parent; software engineer | John writes software from the primary suite and keeps a catalogue of the library’s books as a side project. His editor and house manual sit on the Core. An agent drafts rules for him to review. |
| Steve | 16; teen; secondary school | Steve plays on the Core from his desk upstairs, with his own Valve account. His phone pictures land on the Core, and he treats bin day as a quest. |
| Jean | 14; teen; secondary school | Jean teaches piano after school and performs at local events. She still makes time for French, books and comics, and keeps her sources on the family Core. |

Product names identify real software. Devices and agents should receive no personal names or character traits in the rewritten marketing copy.

## Recommended story thread

**Jean prepares for a performance**. Let Jean rehearse and teach; John verifies the tuning invoice, Sally finishes a client reply, and the family keeps time for the performance. Preserve everyone’s other interests and use one event name/date.

## What already works

- Human review is explicit in client drafts, code suggestions and pump rules.
- Piano, TV, desks, bistro table and patio give usable physical contexts.
- Jean can be a student who teaches and performs; no age or family role needs to be invented to justify her interest.

## Findings and next changes

### BR-01 · P2 · office-tuning; Paperless film and review copies

Jean asks the agent, but the payoff jumps to John searching Paperless. The demo only filters fictional invoice records; it does not show an agent querying Paperless or booking a tuner. The home piano also needs to be identified as her rehearsal/teaching instrument, rather than the venue instrument.

**Recommendation:** Preserve Jean asking the agent. State that John checks the original invoice before calling; do not promise an automatic agent-to-Paperless connection. Mention rehearsing Saturday’s programme and keep the existing three invoice records.

Evidence: [content/families/brennan.json:497](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan.json:497>), [assets/story/demo-receipts.ts:137](</home/liam/devel/ci/CI-Virtual-Home/assets/story/demo-receipts.ts:137>).

App references: [Official source 1](https://docs.paperless-ngx.com/usage/).

### BR-02 · P2 · ftue-hello

The headline promises a first reply, while the dialogue is a clarification question. It is understandable but does not yet demonstrate the useful draft described in the narration.

**Recommendation:** Call this the first message to the agent, or make the existing dialogue a short client-reply draft; use the same version in the review script and film.

Evidence: [content/families/brennan.json:338](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan.json:338>).

### BR-03 · P3 · office-split

Splitting a scan is credible for Sally’s consultancy, but two clients in one scan appears without a reason. The privacy benefit would be clearer with a familiar batch-scanning setup.

**Recommendation:** Add a brief reason: Sally scanned the morning post together and now separates the two clients’ pages. Retain the existing split/check action.

Evidence: [content/families/brennan.json:373](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan.json:373>).

### BR-04 · P2 · kitchen-quest; seraphine-03-habitica

The app fit is good for Steve, but bin day is presented as a Quest that he creates by adding a chore. Habitica distinguishes tasks from Party Quests. The social film also switches from bins to breakfast cleanup without naming Steve.

**Recommendation:** Use a repeating task/Daily for bin day and say he earns XP for completing it. For current dish imagery, keep the dish task but name Steve and make it another task in the same family routine.

Evidence: [content/families/brennan.json:728](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan.json:728>), [scripts/film/uncloud-series.json:44](</home/liam/devel/ci/CI-Virtual-Home/scripts/film/uncloud-series.json:44>).

App references: [Official source 1](https://habitica.com/static/faq), [Official source 2](https://habitica.com/static/features).

### BR-05 · P2 · steve-photos

Backing up Steve’s phone is appropriate. The script jumps from his backup to the family collection, but a backup to his account does not by itself establish that his family can see it.

**Recommendation:** Say he adds selected summer photos to a shared family album; distinguish his private backup from what he chooses to share.

Evidence: [content/families/brennan.json:984](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan.json:984>).

App references: [Official source 1](https://docs.immich.app/features/partner-sharing/).

### BR-06 · P2 · garden-listen; seraphine-06-audiobookshelf

Separate listening positions are supported per user, but the tour only specifies two phones and unnamed listeners. The video names Jean and shows chapter six instead.

**Recommendation:** Name the two listeners and their separate accounts. Keep Jean at chapter six in both the video and corresponding tour detail.

Evidence: [content/families/brennan.json:1280](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan.json:1280>), [scripts/film/uncloud-series.json:47](</home/liam/devel/ci/CI-Virtual-Home/scripts/film/uncloud-series.json:47>).

App references: [Official source 1](https://github.com/advplyr/audiobookshelf).

### BR-07 · P2 · seraphine videos 02, 07, 08, 09, 10 and linked examples

HomeBox, Karakeep, Memos, Miniflux and Baikal are video-only apps. Explicit social entry replaces the underlying caption with the episode’s own card, so the routes are intentional. Continuing into the tour returns to different apps without introducing why this family uses both; Karakeep and Linkwarden overlap especially.

**Recommendation:** Treat these as separate optional vignettes and preserve a named user/purpose across the episode and full tour. Keep Linkwarden for preserved research pages and Karakeep for finding a saved link. Do not claim these scripted cards operate real apps or change the 3D prop.

Evidence: [scripts/scene-links.mts:17](</home/liam/devel/ci/CI-Virtual-Home/scripts/scene-links.mts:17>), [scripts/film/uncloud-series.json:48](</home/liam/devel/ci/CI-Virtual-Home/scripts/film/uncloud-series.json:48>), [scripts/scene-links.mts:50](</home/liam/devel/ci/CI-Virtual-Home/scripts/scene-links.mts:50>), [assets/story/director.ts:693](</home/liam/devel/ci/CI-Virtual-Home/assets/story/director.ts:693>), [assets/story/episode.ts:113](</home/liam/devel/ci/CI-Virtual-Home/assets/story/episode.ts:113>).

App references: [Official source 1](https://docs.linkwarden.app/usage/preservation), [Official source 2](https://github.com/karakeep-app/karakeep).

### BR-08 · P2 · family profile; office-tuning; seraphine-10-baikal

Jean’s new teaching/performing interest appears in her profile and piano stop, while the other scripts remain generic school/reading vignettes. The piano cut introduces a Saturday show and the calendar film a Friday recital; it is unclear whether these are the same event.

**Recommendation:** Use one named upcoming performance as a light thread through rehearsal, programme reading and the family calendar. Keep her schooling and other interests; name separate events explicitly if Friday and Saturday are both retained.

Evidence: [content/families/brennan.json:154](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan.json:154>), [scripts/film/uncloud-series.json:51](</home/liam/devel/ci/CI-Virtual-Home/scripts/film/uncloud-series.json:51>).

App references: [Official source 1](https://sabre.io/baikal/).

### BR-09 · P2 · suite-code comparison

Code Server fits John’s software work and the desk. The Cursor comparison is scoped to browser editing in the body, but a short label alone can suggest Cursor’s AI capabilities are included.

**Recommendation:** Retain the comparison as an alternative for the editor/workspace task. Let Open WebUI carry the separate local-model explanation; do not imply feature parity with Cursor.

Evidence: [content/families/brennan.json:773](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan.json:773>).

App references: [Official source 1](https://coder.com/docs/code-server/FAQ).

### BR-10 · P2 · seraphine-04-bookstack

The house-manual use fits John, but the film searches for page 4 and illustrates a mechanical dial, while the tour has a digital BookStack page and a Home Assistant schedule. These can describe different things, but the distinction is not made.

**Recommendation:** Use the saved page title “Pool timer” or “Pool schedule”. Describe reading the instructions, then changing the schedule separately in Home Assistant. Keep the current illustration as contextual imagery without claiming it is a literal BookStack screen.

Evidence: [scripts/film/uncloud-series.json:45](</home/liam/devel/ci/CI-Virtual-Home/scripts/film/uncloud-series.json:45>), [scripts/film/seraphine_inserts.py:168](</home/liam/devel/ci/CI-Virtual-Home/scripts/film/seraphine_inserts.py:168>).

App references: [Official source 1](https://www.bookstackapp.com/docs/user/content-overview/).

### BR-11 · P2 · office-week; family planning

Sally’s admin hour is a strong, plausible use. “One local file” is a detailed storage claim taken from the catalog snapshot, while current upstream describes Markdown on disk plus a SQLite index. That wording requires a version check rather than being central to the story.

**Recommendation:** Say her tasks and time blocks stay on the Core. Keep precise storage-format claims in verified technical documentation, not the spoken family scene.

Evidence: [content/families/brennan.json:414](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan.json:414>).

App references: [Official source 1](https://github.com/companionintelligence/CI-Planning).

Shared findings also apply: [casting, naming, episode continuity, interaction scope and version consistency](README.md#shared-findings).

## Every tour stop

| Stop / headline | Person / app | Character fit | App fit | Scene element / fit | Verdict | Next copy change |
| --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` · A parcel on the porch | Family / not attributed · setup | Family participation feels natural. | Approved setup action. | front-door: Front door and delivery route fit. | Keep | Keep the concise arrival sequence. [—] |
| 02 `ftue-unbox` · Unpacking at the library desk | Family / not attributed · setup | Steve and Jean share a practical task. | Unboxing, not an app claim. | core: Core desk matches the anchor. | Keep | Keep. [—] |
| 03 `ftue-plug-in` · Jean switches on the Core | Family / not attributed · setup | Jean operates the device with Steve. | Uses the documented project setup story. | core: Core/power anchor fits. | Keep | Keep approved setup wording. [—] |
| 04 `ftue-join` · Jean sets up Wi-Fi | Family / not attributed · setup | Jean can choose Wi-Fi on her phone. | Network setup is described in order. | core: Core plus phone overlay supports it. | Keep | Keep the three visible setup steps. [—] |
| 05 `ftue-pick` · Sally chooses the first apps | Family / not attributed · setup | Sally chooses a tool for her client replies. | Hermes, Planning and Nextcloud each have a stated task. | core: Hub phone overlay provides the app context. | Keep | Keep software product names as product identifiers. [—] |
| 06 `ftue-hello` · A first reply from the agent | Sally · setup | Client administration fits Sally. | Agent draft/review is plausible. | core: Core and chat context fit. | Revise | Name it a first message, or show the draft in the existing dialogue. [BR-02] |
| 07 `office-split` · One scan, two client files | Sally · stirling-pdf | Sensitive client paperwork fits her work. | Splitting a PDF is correct. | core: Core context is adequate; no physical split is promised. | Revise | Explain the batch scan in a few words. [BR-03] |
| 08 `office-week` · An hour before the first call | Sally · ci-planning | Planning an admin hour fits Sally. | Task/time-block planning fits; exact file architecture needs checking. | core: Core desk is a credible workplace. | Verify | Keep benefit and verify or drop storage-format detail. [BR-11] |
| 09 `office-letter` · Five years of client folders | Sally · nextcloud | Client archive fits Sally’s consultancy. | File storage/sync is a good Nextcloud task. | bookshelf: Bookshelf is context; laptop is in narration. | Keep | Keep, and avoid implying automatic client-record merging. [—] |
| 10 `office-tuning` · Who tuned Jean’s piano? | John · paperless | Jean’s teaching/rehearsal and John checking receipts fit. | Invoice retrieval fits Paperless; agent handoff is unproven. | grand-piano: Grand piano and changing sample receipt support it. | Revise | Clarify human verification and one performance date. [BR-01, BR-08] |
| 11 `office-draft` · A reply about a deadline | Sally · ci-hermes | Sally handles her client’s changed deadline. | Local draft followed by human review fits. | core: Core/chat framing supports it. | Keep | Keep the date correction; it makes her judgement visible. [—] |
| 12 `living-sign` · A signature in the chess hall | Sally · docuseal | Signing a client letter fits the consultancy. | In-person signing is supported by DocuSeal. | bistro-table: Bistro-table anchor matches the laptop handover. | Keep | Keep; optionally say she opens the prepared signing form. [—] |
| 13 `living-film` · Four summers ago at the lake | Steve · jellyfin | Steve shares a family memory. | Streaming existing home video fits Jellyfin. | tv-stand: TV and sofas directly support the action. | Keep | Keep this as the family payoff. [—] |
| 14 `kitchen-board` · Planning dinner around the dentist | Family / not attributed · yuvomi | Shared household planning includes everyone. | Calendar, meals and shopping fit Yuvomi. | breakfast-bar: Breakfast-bar anchor matches the meeting. | Keep | Keep one concrete constraint, the dentist appointment. [—] |
| 15 `kitchen-quest` · Steve’s bin day quest | Steve · habitica | A game-like reward fits Steve’s stated interests. | A repeating task earns XP; it is not itself a Party Quest. | fridge: Fridge is household context; bins are off camera. | Revise | Use task/Daily terminology and identify Steve. [BR-04] |
| 16 `suite-code` · John codes the book catalogue | John · code-server | The book catalogue connects John’s job and home. | Browser IDE task is sound; AI parity with Cursor is not established. | writing-desk: Writing desk is appropriate. | Revise | Say alternative for browser editing. [BR-09] |
| 17 `suite-ask` · Debugging the catalogue | John · open-webui | John investigates his own code. | Explicitly local model, explanation checked against code. | loveseat: Loveseat/laptop context is plausible. | Keep | Keep the human verification. [—] |
| 18 `suite-manual` · A house manual Sally can search | John · bookstack | John documenting the home for Sally is useful and caring. | Book/chapter/page, search and history fit BookStack. | laptop: Resolved laptop matches the writing action. | Keep | Keep the house-manual story. [BR-10] |
| 19 `steve-session` · Steam upstairs | Steve · steam-headless | Gaming fits Steve. | Browser access is supported; account and home network are stated. | kids-desk: Kids desk is the intended play location. | Keep | Keep current restraint and match any future screenshots to verified hardware. [—] |
| 20 `steve-photos` · Steve’s summer pictures | Steve · immich | Summer photos give Steve an interest beyond gaming. | Backup fits Immich; sharing needs a separate choice. | kids-desk: Phone use at his desk is plausible. | Revise | Mention a selected shared album. [BR-05] |
| 21 `jean-french` · Jean writes about the lake | Jean · libretranslate | Schoolwork remains compatible with teaching piano. | Machine translation as a check is appropriate. | kids-desk: Her desk fits handwriting and comparison. | Keep | Keep her own judgement explicit. [—] |
| 22 `jean-reader` · Comics and homework on one shelf | Jean · booklore | Books, comics and school PDFs match her profile. | BookLore supports those library formats. | room: Room anchor is context, not a claimed app screenshot. | Keep | Keep; programme research could connect lightly to her performance. [—] |
| 23 `jean-sources` · Jean checks the original wording | Jean · linkwarden | Checking a quotation shows a specific learner task. | A previously preserved screenshot/PDF fits Linkwarden. | kids-desk: Her desk supports source work. | Keep | Keep and retain “she saved”. [—] |
| 24 `jean-aloud` · Jean listens for long sentences | Jean · kokoro | Listening to her own draft is purposeful revision. | Text-to-speech fits Kokoro. | kids-desk: Desk and written essay are coherent. | Keep | Keep. [—] |
| 25 `garden-pump` · One schedule for the pool pump | John · home-assistant | John reviews a household automation rule. | A configured local plug can run the schedule; device support needs confirmation. | pool: Pool is visible context; a pump or relay is not proven visible. | Verify | Keep the human check; state an already-connected compatible plug in detail. [—] |
| 26 `garden-listen` · Two places in one audiobook | Family / not attributed · audiobookshelf | Shared leisure is credible but listeners are unnamed. | Independent progress is per user. | patio: Patio matches listening outside. | Revise | Name listeners and separate accounts. [BR-06] |
| 27 `outro-street` · A library for the whole family | Family / not attributed · — | Warm family close, but Jean’s new interest disappears. | No new app action. | street: Exterior is appropriate for the close. | Revise | Echo her rehearsal or teaching alongside Sally’s work and Steve’s play. [BR-08] |

## Every series script

These rows cover the on-screen script, the corresponding narration and social post. All second-through-tenth episode controls are scripted text reveals. The first episode has the home’s dedicated demonstration.

| Video / app | Hook | Scene / underlying tour app | Verdict | Issue or rationale | Recommendation |
| --- | --- | --- | --- | --- | --- |
| 01 Paperless-ngx | When was Jean’s piano tuned? | office-tuning / paperless | Revise | Tour asks who tuned it; short hook asks when; narration adds an agent without a demonstrated search connection. | Keep the same rehearsal, invoice and last firm across versions; John verifies it. [BR-01, BR-08] |
| 02 HomeBox | Is the TV still under warranty? | office-letter / nextcloud | Revise | Warranty archive fits a parent but HomeBox is absent from the tour; full tour resumes at Sally’s Nextcloud client folders. | Introduce a separate household inventory example and name Sally; keep warranty as recorded information, not an automatic coverage decision. [BR-07] |
| 03 Habitica | Can breakfast cleanup earn points? | kitchen-quest / habitica | Revise | Dishes are plausible for Steve, but the tour shows bin day and Quest terminology is loose. | Name Steve and use a chore task/XP, keeping the existing dishes illustration. [BR-04] |
| 04 BookStack | How do we reset the pool timer? | suite-manual / bookstack | Revise | House manual fits John; numbered page and mechanical timer are not clearly the same as the tour’s digital schedule. | Read the saved “Pool timer” page, then check the schedule in Home Assistant; do not promise UI parity. [BR-10] |
| 05 BookLore | What’s next on my shelf? | jean-reader / booklore | Keep | Jean’s reading interest and BookLore’s library are aligned; this is a separate reading vignette. | Keep owned-file language and avoid implying access to an Apple Books subscription catalog. [—] |
| 06 Audiobookshelf | Can I keep listening by the pool? | jean-reader / booklore | Revise | Jean and chapter six provide a better specific actor than the unnamed two-phone tour, but the details differ. | Use Jean’s account and the same audiobook/position in the linked example. [BR-06] |
| 07 Karakeep | Where’s my science fair link? | jean-sources / linkwarden | Revise | A science-fair bookmark is plausible, but the full tour resumes at a Linkwarden preservation story and Karakeep is not introduced. | Make this explicitly an optional saved-link example, or align future copy to the existing Linkwarden task. [BR-07] |
| 08 Memos | What made the soup so good? | kitchen-board / yuvomi | Revise | Recipe notes fit the family; Memos is an extra app attached to a Yuvomi household-planning stop. | Name the cook and explain the note is separate from meal planning; one dill detail is enough. [BR-07] |
| 09 Miniflux | Chess news before coffee? | suite-manual / bookstack | Revise | Chess fits the home but John’s reading habit is introduced only in the post. the underlying tour at that laptop is BookStack’s manual. | Name John in the hook/context and identify the chess-feed example as a separate activity; feeds still fetch from publishers. [BR-07] |
| 10 Baikal | Did the recital time change? | office-tuning / paperless | Revise | A recital fits Jean’s new interest; Baikal is absent from the tour and Friday conflicts with an unnamed Saturday show. | Use the same named event/date, and say she edits her calendar app with Baikal syncing configured devices. [BR-07, BR-08] |

## Closing and next action

| Current closing | Button / destination | Review | Recommendation |
| --- | --- | --- | --- |
| Which files would you bring home first? Compare app prices and privacy labels in Companion Hub. | See Companion Core · https://ci.computer/core | The closing asks the visitor to compare apps in the Hub while the only closing button offers Companion Core. Both are valid destinations, but the sentence does not lead naturally to that button. | End with the household benefit and an invitation to see the Core; keep app comparisons in the existing app-listing links. |

## Sources and verification

| Reference | What it supports |
| --- | --- |
| [Paperless document archive](https://docs.paperless-ngx.com/usage/) | OCR and document search; not proof of this demo’s agent integration. |
| [Habitica task types](https://habitica.com/static/faq) | Habits, repeating Dailies and one-off To-Dos. |
| [Habitica Quests](https://habitica.com/static/features) | Party Quests are distinct from completing household tasks. |
| [BookStack organization](https://www.bookstackapp.com/docs/user/content-overview/) | Books, optional chapters and named pages. |
| [Immich sharing](https://docs.immich.app/features/partner-sharing/) | Sharing is a configured action distinct from phone backup. |
| [Audiobookshelf](https://github.com/advplyr/audiobookshelf) | Progress is per user and synced across devices. |
| [DocuSeal in-person signing](https://www.docuseal.com/resources/sign-documents-in-person) | Prepared recipient submission can be signed on the same device. |
| [Code Server](https://coder.com/docs/code-server/FAQ) | Browser editor, extension differences; no automatic Cursor AI parity. |
| [Baikal](https://sabre.io/baikal/) | CalDAV/CardDAV server used through compatible clients. |
| [Linkwarden preservation](https://docs.linkwarden.app/usage/preservation) | Preserved screenshot/PDF must have been successfully captured. |
| [Karakeep](https://github.com/karakeep-app/karakeep) | Bookmarks, notes, images and search. |
| [BookLore formats](https://github.com/booklore-app/booklore-docs/blob/master/docs/reader-preferences.md) | PDF, ebook and comic reader formats. |
| [Yuvomi](https://github.com/ulsklyc/yuvomi) | Family meals, shopping, calendar and tasks. |
| [LibreTranslate](https://docs.libretranslate.com/) | Self-hosted machine translation. |
| [Kokoro](https://github.com/remsky/Kokoro-FastAPI) | Text-to-speech; editorial judgement is the human’s. |
| [Steam Headless](https://github.com/Steam-Headless/docker-steam-headless) | Browser game streaming exists; actual game/hardware not retested. |
| [Nextcloud files](https://docs.nextcloud.com/server/latest/user_manual/en/files/index.html) | Files, sync and sharing. |
| [Companion Planning](https://github.com/companionintelligence/CI-Planning) | Current upstream describes Markdown storage plus SQLite indexing. |
| [Miniflux](https://miniflux.app/features.html) | Feed reader, article categories and bookmarks. |

**Authored source:** [content/families/brennan.json](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan.json>). Bake anchors were checked in [content/families/brennan.bake.json](</home/liam/devel/ci/CI-Virtual-Home/content/families/brennan.bake.json>).

**Next update:** Use Jean preparing Saturday’s programme as a light family thread, while keeping each person’s existing interests. Keep the agent generic and show John verifying the original invoice; do not add a new automation to the demo. Align the five video-only app examples with the captions visitors see on arrival. Revise bin-day task terminology, shared-photo choice and separate audiobook profiles. Refresh generated copies from approved source only after the copy pass is accepted.

**Limits:** This is a script/anchor/code review with one existing piano screenshot inspected, not a fresh mobile/desktop geometry or video-frame audit. The fictional receipt search does not prove Paperless integration or agent access. Upstream documentation confirms the class of task; the deployed Hub version and hardware were not retested.
