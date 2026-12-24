> Historical audit: see the [Batch 05 copy update](../family-copy-update-batch-05-2026-12-18/nwachukwu.md). Images below preserve the pre-update state; the current Desktop Batch 05 folder contains revised copy.

# Nwachukwu · Cute Starter Cottage · critical script review

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Review and recommendations only. Current source copy is quoted below. Apps, scenes, interactions and production scripts have not been rewritten in this audit.

A loving, coherent grandparents-and-grandchild household. Ngozi’s papers and committee drafts fit her established experience; Emeka’s cooking, garden and practical messages fit his interests; Chidi’s stories, family photos and tomato counting suit an eight-year-old. Most premises should stay. Eight targeted findings cover authored agent identities, configured ebook/backup/camera boundaries, a clearer PDF handoff, patio wording, an inaccurate hidden child-privacy note and the closing CTA mismatch. Reviewed all 24 stops, ten derived scripts, three character ads and the selected film independently of capture automation labels.

## Reference facts and current copy

| Detail | Reference |
| --- | --- |
| Home | Cute Starter Cottage |
| Family / source variant | Nwachukwu · nwachukwu |
| Estimated construction comparison | $140,000; approximately 78 m² / 838 sq ft of modeled indoor rooms. Historical 2024 benchmark, not a current valuation or fixed story fact. [Method](cost-reference.json). |
| Current headline | Two grandparents, one grandchild and one Companion Core in a small cottage. |
| Current family introduction | Ngozi keeps the household papers, Emeka cooks and grows tomatoes, and eight-year-old Chidi reads in his corner. One Companion Core in the living room serves all three. |
| Source | [content/families/nwachukwu.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/nwachukwu.json) |
| Camera lock | [content/families/nwachukwu.bake.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/nwachukwu.bake.json) |
| Tour on published site | [Published scene](https://homes.ci.computer/room-creator?mode=view&house=cutestarter&family=nwachukwu) · may differ from the captured local build. |

Home, cast, roles, existing apps and scene elements are retained for any later copy pass. Headlines and captions are current editorial copy, not immutable facts. Construction estimates must not be used to infer family income or a real location.

## People and established interests

| Person | Age / role | Work | Authored profile or interests |
| --- | --- | --- | --- |
| Ngozi | 67 / grandparent | retired church treasurer | Interests are established by the actions in the tour, not inferred from the name or surname. |
| Emeka | 70 / grandparent | retired bus driver, cooks and grows tomatoes | Interests are established by the actions in the tour, not inferred from the name or surname. |
| Chidi | 8 / child | primary school | Interests are established by the actions in the tour, not inferred from the name or surname. |

Agent/device names and personalities in the quoted source are legacy copy to review. Recommendations use the agent, the local model, Companion Core or the software product name. Actual people retain their names.

## What works

- Named family members cooperate naturally during setup, shopping and gardening. First run and Your turn are phase headings, not missing actor badges; no setup/outro anonymisation is warranted.
- Both agents receive supplied notes and only draft. Ngozi and Emeka read and send their own messages; the three chat-service notes already state the external-channel boundary.
- PhotoPrism’s family-photo reveal leaves recognition to Grandpa. Papra retrieves a receipt already filed, Firefly III uses manual household entries, and Grist combines Chidi’s observation with Emeka’s record keeping.
- Audiobookshelf stories, Koodo read-aloud and the family’s mStream recordings provide distinct, age-appropriate listening/reading examples. The biscuit wager and familiar stories give the child a human motivation without an agent or invented biography.
- The actual shelf/Core, low bookshelf, toy box, single bed, loveseat, kitchen appliances and trestle table support the indoor walk. No desk, living-room television or dedicated app demonstration is needed.
- The committee booking, agenda and combined meeting file form a useful thread. The tomatoes and unfinished whale story give the tour an affectionate closing callback. Existing food and music choices need no inferred cultural explanation.

## Findings and recommendations

### nwachukwu-01 · P1 · members[].companion; ftue-hello; living-draft; kitchen-reply; dialogue; derived scene 08 and film

Two authored agents retain personal names and personality arrays. Names remain in the greeting title/body/self-introduction and two drafting bodies even though the UI may label agents generically. The existing operational jobs and human-send limits are sound.

**Recommendation:** Remove companion name and personality fields entirely. Use the person’s agent or the real product name in prose and remove the self-naming introduction. Preserve runtime, voice, memory, jobs/limits, human names, all stable IDs and attribution, and the installation/chat disclosures. Keep the literal biscuit wager; it is not an agent identity.

**Evidence:** [content/families/nwachukwu.json:28](</home/liam/devel/ci/CI-Virtual-Home/content/families/nwachukwu.json:28>); [content/families/nwachukwu.json:31](</home/liam/devel/ci/CI-Virtual-Home/content/families/nwachukwu.json:31>); [content/families/nwachukwu.json:50](</home/liam/devel/ci/CI-Virtual-Home/content/families/nwachukwu.json:50>); [content/families/nwachukwu.json:53](</home/liam/devel/ci/CI-Virtual-Home/content/families/nwachukwu.json:53>); [content/families/nwachukwu.json:257](</home/liam/devel/ci/CI-Virtual-Home/content/families/nwachukwu.json:257>); [content/families/nwachukwu.json:262](</home/liam/devel/ci/CI-Virtual-Home/content/families/nwachukwu.json:262>); [content/families/nwachukwu.json:440](</home/liam/devel/ci/CI-Virtual-Home/content/families/nwachukwu.json:440>); [content/families/nwachukwu.json:568](</home/liam/devel/ci/CI-Virtual-Home/content/families/nwachukwu.json:568>); [reference/story/family-audit-batch-05-2026-12-18/script-snapshot.json:1010](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-05-2026-12-18/script-snapshot.json:1010>)

### nwachukwu-02 · P2 · kids-reader capability/body; derived scene 05

The library is stated to live on the Core without specifying the selected storage source. The current Hub compose does enable the HTTP data source and OPDS and mounts uploads, so Core storage is supported. Selection, persisted books and the applicable installed-version sync licence remain unverified. Read-aloud itself is a supported premise, not an app mismatch.

**Recommendation:** Keep Chidi’s read-aloud chapter and the Kindle mapping. Scope the library to the family’s configured Core data source, with a concise note about selecting Docker storage and checking applicable sync licensing. Do not imply opening the web reader alone moves books to the Core, or invent a paid-reading requirement, DRM conversion or new storage service.

**Evidence:** [content/families/nwachukwu.json:317](</home/liam/devel/ci/CI-Virtual-Home/content/families/nwachukwu.json:317>); [content/families/nwachukwu.json:338](</home/liam/devel/ci/CI-Virtual-Home/content/families/nwachukwu.json:338>); [content/story/catalog-apps.json:6481](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:6481>); [../CI-Marketplace/apps/koodo-reader/docker-compose.json:12](</home/liam/devel/ci/CI-Marketplace/apps/koodo-reader/docker-compose.json:12>); [../CI-Marketplace/apps/koodo-reader/docker-compose.json:16](</home/liam/devel/ci/CI-Marketplace/apps/koodo-reader/docker-compose.json:16>); [../CI-Marketplace/apps/koodo-reader/docker-compose.json:36](</home/liam/devel/ci/CI-Marketplace/apps/koodo-reader/docker-compose.json:36>); [../CI-Marketplace/apps/koodo-reader/docker-compose.json:43](</home/liam/devel/ci/CI-Marketplace/apps/koodo-reader/docker-compose.json:43>); [reference/story/family-audit-batch-05-2026-12-18/script-snapshot.json:920](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-05-2026-12-18/script-snapshot.json:920>); [/home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/frames.json:574](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/frames.json:574>)

### nwachukwu-03 · P2 · living-backup; derived scene 07; backup author note

Local encrypted backups fit the task, but this household’s selected source folders, disk access and encryption job are unverified. The sibling compose declares only Duplicati state under /data, not the family-file source or backup-disk mount. Unlike the prior family, this body does not claim a disk is physically beside the visible Core.

**Recommendation:** Keep Ngozi’s first-Saturday routine and existing Backblaze comparison. Scope it to selected folders in her configured encrypted local backup, using a short note for accessible source/destination paths and the retained key. Do not imply installation protects every app automatically or offers the same offsite protection as a separate remote copy.

**Evidence:** [content/families/nwachukwu.json:399](</home/liam/devel/ci/CI-Virtual-Home/content/families/nwachukwu.json:399>); [content/families/nwachukwu.json:409](</home/liam/devel/ci/CI-Virtual-Home/content/families/nwachukwu.json:409>); [content/families/nwachukwu.json:906](</home/liam/devel/ci/CI-Virtual-Home/content/families/nwachukwu.json:906>); [../CI-Marketplace/apps/duplicati/docker-compose.json:10](</home/liam/devel/ci/CI-Marketplace/apps/duplicati/docker-compose.json:10>); [reference/story/family-audit-batch-05-2026-12-18/script-snapshot.json:980](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-05-2026-12-18/script-snapshot.json:980>); [/home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/frames.json:736](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/frames.json:736>)

### nwachukwu-04 · P2 · garden-camera; Frigate author note; derived scene 04; selected film camera beat

Frigate can record a configured compatible IP-camera stream, but this camera/feed, recording settings and retained clip are unverified. The hidden author note says the body names an IP camera and border-only view; the actual body and exact derived part do neither. The part note is null. No automatic squirrel-recognition claim is made, and an absent rendered camera is not proof no camera could be installed.

**Recommendation:** Keep the tomato mystery and local-recording purpose. Make Emeka’s review of recorded footage explicit and add a concise existing-card note requiring a compatible configured camera and recording storage. Correct the author note to match the actual wording. Keep Ring as the existing task comparison; do not promise model detection, accuracy, prevention, remote access or savings.

**Evidence:** [content/families/nwachukwu.json:812](</home/liam/devel/ci/CI-Virtual-Home/content/families/nwachukwu.json:812>); [content/families/nwachukwu.json:829](</home/liam/devel/ci/CI-Virtual-Home/content/families/nwachukwu.json:829>); [content/families/nwachukwu.json:905](</home/liam/devel/ci/CI-Virtual-Home/content/families/nwachukwu.json:905>); [content/story/catalog-apps.json:1664](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:1664>); [../CI-Marketplace/apps/frigate/docker-compose.json:6](</home/liam/devel/ci/CI-Marketplace/apps/frigate/docker-compose.json:6>); [../CI-Marketplace/apps/frigate/docker-compose.json:9](</home/liam/devel/ci/CI-Marketplace/apps/frigate/docker-compose.json:9>); [reference/story/family-audit-batch-05-2026-12-18/script-snapshot.json:890](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-05-2026-12-18/script-snapshot.json:890>); [/home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/frames.json:1708](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/frames.json:1708>); [/home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/22-desktop.jpg](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/22-desktop.jpg>)

### nwachukwu-05 · P3 · table-agenda followed by table-booking

The linked document task is sound, but the agenda is saved merely as a document before the next beat combines it in a PDF tool. Its PDF export and manual handoff are left implicit. The two packages do not declare a shared household-document mount. This is a clarity gap, not an explicit claim of automatic integration or a product failure.

**Recommendation:** Have Ngozi export the agenda as a PDF in table-agenda, then supply the agenda PDF and booking confirmation to Stirling-PDF, merge them in the desired order, download and send the result. Keep the existing apps, committee purpose, table and human-send action; mention only each beat’s declared app in that beat. A short handoff is sufficient.

**Evidence:** [content/families/nwachukwu.json:719](</home/liam/devel/ci/CI-Virtual-Home/content/families/nwachukwu.json:719>); [content/families/nwachukwu.json:739](</home/liam/devel/ci/CI-Virtual-Home/content/families/nwachukwu.json:739>); [content/families/nwachukwu.json:756](</home/liam/devel/ci/CI-Virtual-Home/content/families/nwachukwu.json:756>); [../CI-Marketplace/apps/libreoffice/docker-compose.json:9](</home/liam/devel/ci/CI-Marketplace/apps/libreoffice/docker-compose.json:9>); [../CI-Marketplace/apps/stirling-pdf/docker-compose.json:10](</home/liam/devel/ci/CI-Marketplace/apps/stirling-pdf/docker-compose.json:10>); [/home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/19-desktop.jpg](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/19-desktop.jpg>); [/home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/20-mobile.jpg](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/20-mobile.jpg>)

### nwachukwu-06 · P3 · garden-trusses body

The source calls the outdoor surface a deck. The actual house/plan and inspected full frames show a ground-level brick patio, and the bake resolves the stable deck anchor role to type patio. The garden checklist and three-plant task themselves are sensible.

**Recommendation:** Use patio in the prose while preserving the deck anchor ID, camera and scene. Keep Emeka’s checklist and Chidi helping with string. No tomato model, canes or new prop interaction needs to be added.

**Evidence:** [content/families/nwachukwu.json:867](</home/liam/devel/ci/CI-Virtual-Home/content/families/nwachukwu.json:867>); [content/houses/cutestarter.json:1757](</home/liam/devel/ci/CI-Virtual-Home/content/houses/cutestarter.json:1757>); [content/houses/cutestarter.plan.json:1](</home/liam/devel/ci/CI-Virtual-Home/content/houses/cutestarter.plan.json:1>); [content/families/nwachukwu.bake.json:33](</home/liam/devel/ci/CI-Virtual-Home/content/families/nwachukwu.bake.json:33>); [/home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/frames.json:1789](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/frames.json:1789>); [/home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/23-mobile.jpg](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/23-mobile.jpg>)

### nwachukwu-07 · P2 · final author note about Chidi’s apps and privacy

The child-room examples are one Audiobookshelf beat, one Koodo Reader beat and one mStream beat; the note describes two Audiobookshelf beats. It also asserts no profile and no listening log without account/retention evidence. Audiobookshelf supports user progress and listening-session records. This is hidden source copy, not a privacy claim spoken by the whale-story excerpt, and it does not prove Chidi has his own account.

**Recommendation:** Correct the app description and retain the sound intent that Chidi has no agent and uses family-selected material. Remove the blanket no-log assurance or precisely scope it to a verified setup. Do not invent a child-access ban, require a new account, disable a useful progress feature, or change the warm listening story.

**Evidence:** [content/families/nwachukwu.json:273](</home/liam/devel/ci/CI-Virtual-Home/content/families/nwachukwu.json:273>); [content/families/nwachukwu.json:311](</home/liam/devel/ci/CI-Virtual-Home/content/families/nwachukwu.json:311>); [content/families/nwachukwu.json:352](</home/liam/devel/ci/CI-Virtual-Home/content/families/nwachukwu.json:352>); [content/families/nwachukwu.json:908](</home/liam/devel/ci/CI-Virtual-Home/content/families/nwachukwu.json:908>); [content/story/catalog-apps.json:6397](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:6397>); [../CI-Marketplace/apps/audiobookshelf/docker-compose.json:16](</home/liam/devel/ci/CI-Marketplace/apps/audiobookshelf/docker-compose.json:16>)

### nwachukwu-08 · P2 · closing.body versus closing.cta

The closing invites browsing the Companion Hub store and picking apps, but its sole See Companion Core button opens https://ci.computer/core. This is an invitation/destination mismatch even without a price or privacy claim. The separate biscuit/tomato outro is coherent.

**Recommendation:** End the closing body with an invitation to explore Companion Core for the household’s receipts, photos and stories. Preserve the exact CTA label and URL and the warm outro. Do not add another button or type the engine-added signoff into source.

**Evidence:** [content/families/nwachukwu.json:889](</home/liam/devel/ci/CI-Virtual-Home/content/families/nwachukwu.json:889>); [content/families/nwachukwu.json:895](</home/liam/devel/ci/CI-Virtual-Home/content/families/nwachukwu.json:895>); [content/families/nwachukwu.json:897](</home/liam/devel/ci/CI-Virtual-Home/content/families/nwachukwu.json:897>); [content/families/nwachukwu.json:898](</home/liam/devel/ci/CI-Virtual-Home/content/families/nwachukwu.json:898>)

## Every stop: fixed scene and app details

| Stop | Headline | App | Person | Use | Scene description | Active element | Verdict | Recommendation |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | Emeka carries the parcel in | Setup / family context | Emeka | Approved setup or family context | First run; wide view of front door | front door; caption navigation only | Keep | Keep both grandparents’ participation and the current order. |
| 02 `ftue-unbox` | Chidi reads the guide aloud | Setup / family context | Family / not attributed | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep Chidi reading aloud and Emeka helping. |
| 03 `ftue-plug-in` | The Core wakes up | Setup / family context | Ngozi | Approved setup or family context | First run; close view of core | core; caption navigation only | Keep | Keep people, order and existing emphasis. |
| 04 `ftue-join` | Ngozi joins it from her phone | Setup / family context | Family / not attributed | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep Ngozi’s action and phone control structure. |
| 05 `ftue-pick` | Shopping for Emeka, stories for Chidi | [Papra](https://hub.ci.computer/store/papra), [KitchenOwl](https://hub.ci.computer/store/kitchenowl), [Audiobookshelf](https://hub.ci.computer/store/audiobookshelf) | Emeka | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep both grandparents’ choices and the exact installation disclosure. |
| 06 `ftue-hello` | Gingersnap says hello | [Hermes](https://hub.ci.computer/store/ci-hermes) | Ngozi | an agent that connects to chat apps, email and more from one self-hosted app | First run; medium view of core | core; caption navigation only | Revise | Apply nwachukwu-01 while retaining Ngozi’s warm greeting and disclosure. |
| 07 `kids-lookup` | Chidi bets a biscuit | [Audiobookshelf](https://hub.ci.computer/store/audiobookshelf) | Chidi | listen to your audiobooks and podcasts, and pick up where you left off | Chidi’s corner; close view of low bookshelf | low bookshelf; caption navigation only | Keep | Keep this listening story and task-specific Audible comparison; correct the hidden note without adding a child-access rule. |
| 08 `kids-reader` | Chidi hears the chapter read aloud | [Koodo Reader](https://hub.ci.computer/store/koodo-reader) | Chidi | read ebooks in your browser, with text-to-speech; your library lives on your Core | Chidi’s corner; medium view of toy box | toy box; caption navigation only | Verify | Apply nwachukwu-02; retain the child’s chapter, current scene and Kindle mapping. |
| 09 `kids-stories` | Grandpa’s tortoise stories play again | [mStream](https://hub.ci.computer/store/mstream) | Chidi | stream your own music from your Core to a browser or an app | Chidi’s corner; medium view of single bed | single bed; caption navigation only | Keep | Keep the recording premise, bed and music-service mapping as a personal-audio alternative. |
| 10 `living-backup` | A backup of the family files | [Duplicati](https://hub.ci.computer/store/duplicati) | Ngozi | back up your files with encryption before they leave your Core | The living room; close view of core | core; caption navigation only | Verify | Apply nwachukwu-03 with a concise configured-backup scope; retain the first-Saturday routine. |
| 11 `living-draft` | A change to the hall booking | [Hermes](https://hub.ci.computer/store/ci-hermes) | Ngozi | an agent that connects to chat apps, email and more from one self-hosted app | The living room; medium view of loveseat | loveseat; caption navigation only | Revise | Apply nwachukwu-01; keep the supplied notes, human read/send and exact chat-service note. |
| 12 `living-photos` | Who has Chidi’s smile? | [PhotoPrism](https://hub.ci.computer/store/photoprism) | Chidi | Browse and tag pictures in a photo library on the Core. | The living room; wide view of loveseat | loveseat; caption navigation only | Keep | Keep this reveal and the narrow Google Photos comparison. |
| 13 `living-week` | The school run follows sports day | [Baikal](https://hub.ci.computer/store/baikal) | Emeka | a small CalDAV and CardDAV server for your calendars and contacts | The living room; medium view of room | room; caption navigation only | Keep | Keep the calendar task; no new account, service or feature is needed. |
| 14 `kitchen-list` | Plantain and tomato paste | [KitchenOwl](https://hub.ci.computer/store/kitchenowl) | Emeka | a shared grocery list, recipe book, meal planner and expense tracker for the household | Emeka’s kitchen; close view of fridge | fridge; caption navigation only | Keep | Keep the plantain/tomato-paste exchange without adding cultural biography. |
| 15 `kitchen-reply` | The bus shelter needs a bench | [Hermes](https://hub.ci.computer/store/ci-hermes) | Emeka | an agent that connects to chat apps, email and more from one self-hosted app | Emeka’s kitchen; medium view of counter run | counter run; caption navigation only | Revise | Apply nwachukwu-01; retain the supplied input, human check/send and exact chat-service note. |
| 16 `kitchen-music` | Emeka cooks to his own music | [Jellyfin](https://hub.ci.computer/store/jellyfin) | Emeka | stream your own movies, shows and music to every screen in the house | Emeka’s kitchen; medium view of range | range; caption navigation only | Keep | Keep the own-collection music example and Plex mapping; no ancestry or additional taste should be inferred. |
| 17 `table-papers` | One day left on the warranty | [Papra](https://hub.ci.computer/store/papra) | Ngozi | archive the receipts, warranties and contracts you rarely look at, until you need them | Papers at the table; medium view of trestle table | trestle table; caption navigation only | Keep | Keep this concrete retrieval motivation and Google Drive mapping. |
| 18 `table-budget` | Ngozi sorts the household bills | [Firefly III](https://hub.ci.computer/store/firefly-iii) | Ngozi | track accounts, budgets, bills and savings goals, with rules that sort your transactions | Papers at the table; close view of trestle table | trestle table; caption navigation only | Keep | Keep the household scope and manual entry; treat bills as ordinary expense records rather than inventing a new accounting workflow. |
| 19 `table-agenda` | An agenda for the hall committee | [LibreOffice](https://hub.ci.computer/store/libreoffice) | Ngozi | the LibreOffice suite in your browser | Papers at the table; medium view of trestle table | trestle table; caption navigation only | Revise | Apply the small handoff clarification in nwachukwu-05; retain the suite and committee purpose. |
| 20 `table-booking` | One file for the committee | [Stirling-PDF](https://hub.ci.computer/store/stirling-pdf) | Ngozi | merge, split, compress and convert PDFs on your own Core | Papers at the table; medium view of trestle table | trestle table; caption navigation only | Revise | Apply nwachukwu-05: upload/select the PDFs, merge in order, download and send. Keep the existing apps and controls. |
| 21 `garden-journal` | Chidi counts the green tomatoes | [Grist](https://hub.ci.computer/store/grist) | Chidi | Track a count over time in a spreadsheet on the Core. | Out the back door; medium view of patio | patio; caption navigation only | Keep | Keep the thirteen-versus-nine observation, manual row and plant columns. |
| 22 `garden-camera` | Who took the ripe tomatoes? | [Frigate](https://hub.ci.computer/store/frigate) | Emeka | a local video recorder with object detection for your IP cameras | Out the back door; medium view of patio | patio; caption navigation only | Verify | Apply nwachukwu-04, retaining the mystery and human observation of footage. |
| 23 `garden-trusses` | A job for the tallest tomatoes | [Jotty](https://hub.ci.computer/store/jotty) | Emeka | lightweight checklists and notes with Kanban boards and sharing | Out the back door; wide view of patio | patio; caption navigation only | Revise | Apply nwachukwu-06: use patio in prose and keep all anchor/camera values and the existing checklist task. |
| 24 `outro-street` | A biscuit still at stake | Setup / family context | Family / not attributed | Approved setup or family context | Your turn; wide view of street | street; caption navigation only | Keep | Keep the warm callback and film flag; correct the separate closing invitation under nwachukwu-08. |

## Current script and screenshots at every stop

All screenshots come from the current local build. A “More” before/after pair proves only that the detail panel opens. No home in this batch has a dedicated prop demo. Other screenshots show desktop/mobile caption views, not invented app or furniture interactions.

### 01 · Emeka carries the parcel in

`ftue-delivery` · **Keep**

**Current caption:** A parcel waits on the top step. Emeka carries the Companion Core to the shelf Ngozi has cleared.

| Check | Assessment |
| --- | --- |
| Character | Emeka carries the parcel while Ngozi makes space: warm shared setup. |
| App | Core delivery, without a new app claim. |
| Scene | Front entry/top step leads to the actual Core shelf. |
| Issue | No attribution defect in this first-run family action. |
| Recommendation | Keep both grandparents’ participation and the current order. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/01-mobile.jpg>) |

### 02 · Chidi reads the guide aloud

`ftue-unbox` · **Keep**

**Current caption:** Emeka lifts out the Companion Core. Chidi finds a power cable, a recovery USB drive and a quick-start guide. He reads the guide aloud.

| Check | Assessment |
| --- | --- |
| Character | Eight-year-old Chidi can read the guide while Emeka unboxes. |
| App | An ordinary setup explanation, not proof of hardware contents or app operation. |
| Scene | Core shelf matches setup; people and loose packaging need not be rendered. |
| Issue | First run is a valid phase header despite absent member metadata. |
| Recommendation | Keep Chidi reading aloud and Emeka helping. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/02-mobile.jpg>) |

### 03 · The Core wakes up

`ftue-plug-in` · **Keep**

**Current caption:** Ngozi plugs in the cable, and Chidi presses the button. The Core wakes and opens its own Wi-Fi network.

| Check | Assessment |
| --- | --- |
| Character | Ngozi connects power and Chidi presses the button; no age or role contradiction. |
| App | Fits the existing Core wake/network sequence. |
| Scene | Core close-up and existing ring/wake emphasis suit setup. |
| Issue | No reason to anonymise named family cooperation. |
| Recommendation | Keep people, order and existing emphasis. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/03-mobile.jpg>) |

### 04 · Ngozi joins it from her phone

`ftue-join` · **Keep**

**Current caption:** Ngozi opens the Wi-Fi settings on her phone and joins the Core’s own network. Then she picks the home network.

| Check | Assessment |
| --- | --- |
| Character | Ngozi handles phone setup without stereotyping a grandparent’s abilities. |
| App | The stated Wi-Fi steps match the existing illustrative phone rows. |
| Scene | Core and phone-style caption fit; a real network join was not tested. |
| Issue | Generic first-run phase heading is not an actor badge. |
| Recommendation | Keep Ngozi’s action and phone control structure. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/04-mobile.jpg>) |

### 05 · Shopping for Emeka, stories for Chidi

`ftue-pick` · **Keep**

**Current caption:** Ngozi chooses Hermes and Papra in the Companion Hub store. Emeka adds KitchenOwl for the shopping and Audiobookshelf for Chidi’s stories.

| Check | Assessment |
| --- | --- |
| Character | Ngozi chooses papers/drafting tools; Emeka chooses shopping and stories for Chidi. |
| App | Hermes, Papra, KitchenOwl and Audiobookshelf fit the existing purposes. |
| Scene | Continues Core/phone setup after joining the network. |
| Issue | Joint named participation is coherent; no agent personal name is present here. |
| Recommendation | Keep both grandparents’ choices and the exact installation disclosure. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/05-mobile.jpg>) |

### 06 · Gingersnap says hello

`ftue-hello` · **Revise**

**Current caption:** From the loveseat, Ngozi sends her first message to the agent she named Gingersnap. The reply comes from the Core nearby.

**Agent dialogue (current source):** Good morning, Ngozi. This is Gingersnap. Where shall we begin?

| Check | Assessment |
| --- | --- |
| Character | Ngozi initiating the first message fits her later committee drafting. |
| App | Hermes supports supplied messaging; the existing chat-service note correctly scopes the channel. |
| Scene | Loveseat and Core are nearby; messages need not appear on a 3D screen. |
| Issue | Title, body and authored greeting retain the digital identity. |
| Recommendation | Apply nwachukwu-01 while retaining Ngozi’s warm greeting and disclosure. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/06-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/06-mobile.jpg>) |

### 07 · Chidi bets a biscuit

`kids-lookup` · **Keep**

**Current caption:** Chidi picks a whale story from the family’s Audiobookshelf library on the Core. He bets Grandpa a biscuit he’ll finish listening before the weekend.

| Check | Assessment |
| --- | --- |
| Character | A whale story and biscuit wager fit an eight-year-old and affectionate grandparent interaction. |
| App | Audiobookshelf suits supplied family audiobooks; no Audible purchase import or DRM removal is claimed. |
| Scene | Actual low bookshelf/Kids Corner fits choosing a story. |
| Issue | The excerpt is sound. A separate hidden author note makes an unverified no-log assurance, addressed in nwachukwu-07. |
| Recommendation | Keep this listening story and task-specific Audible comparison; correct the hidden note without adding a child-access rule. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/07-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/07-mobile.jpg>) |

### 08 · Chidi hears the chapter read aloud

`kids-reader` · **Verify**

**Current caption:** On the rug by the toy box, Chidi settles into a chapter, and Koodo Reader reads it aloud. The family’s ebooks sit in one library on the Core.

| Check | Assessment |
| --- | --- |
| Character | A read-aloud chapter fits Chidi’s established reading interest. |
| App | Koodo supports reading/read-aloud; Core library storage depends on selected data source and applicable installed sync licence. |
| Scene | Toy box and room rug exist; the close-up need not show the whole rug or a device. |
| Issue | Core storage is a supported configured route, not an automatic property of opening the reader. |
| Recommendation | Apply nwachukwu-02; retain the child’s chapter, current scene and Kindle mapping. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/08-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/08-mobile.jpg>) |

### 09 · Grandpa’s tortoise stories play again

`kids-stories` · **Keep**

**Current caption:** After school, Chidi stretches out on his bed. He picks a recording from the family collection in mStream. Grandpa’s tortoise has another trick to try.

| Check | Assessment |
| --- | --- |
| Character | A family recording of Grandpa’s tortoise story gives Chidi a familiar after-school choice. |
| App | mStream can stream the family’s own audio files; a spoken recording does not require an audiobook-specific service. |
| Scene | The single bed is present and correctly resolved. |
| Issue | No app mismatch or evidence of a real tortoise/pet. The hidden note’s two-Audiobookshelf description should not overwrite this mStream task. |
| Recommendation | Keep the recording premise, bed and music-service mapping as a personal-audio alternative. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/09-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/09-mobile.jpg>) |

### 10 · A backup of the family files

`living-backup` · **Verify**

**Current caption:** On the first Saturday, Ngozi backs up the family files. Duplicati encrypts them on the Core before copying them to a local disk.

| Check | Assessment |
| --- | --- |
| Character | Ngozi’s scheduled care for family files fits her paper-organising role. |
| App | Encrypted backup to selected local storage is supported; actual job, source/destination access and key are unverified. |
| Scene | The shelf/Core is visible; the disk is not explicitly placed on that shelf. |
| Issue | No missing-disk visual contradiction. Package state storage alone does not establish access to family files. |
| Recommendation | Apply nwachukwu-03 with a concise configured-backup scope; retain the first-Saturday routine. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/10-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/10-mobile.jpg>) |

### 11 · A change to the hall booking

`living-draft` · **Revise**

**Current caption:** Ngozi types three lines about the new booking. Gingersnap drafts a reply using the Core’s local model. Ngozi reads it on the loveseat and sends it herself.

**Agent dialogue (current source):** The draft reply is ready. Please read it through before you send it.

| Check | Assessment |
| --- | --- |
| Character | Ngozi supplies three booking lines, reads the draft and sends it herself; the job/limit boundary is strong. |
| App | A local-model Hermes draft from supplied text is supported by the catalog’s default route; the chat channel is separately disclosed. |
| Scene | Actual loveseat supports the seated task. |
| Issue | The digital personal name remains in the body. |
| Recommendation | Apply nwachukwu-01; keep the supplied notes, human read/send and exact chat-service note. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/11-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/11-mobile.jpg>) |

### 12 · Who has Chidi’s smile?

`living-photos` · **Keep**

**Current caption:** On the loveseat, Chidi browses old family photos scanned into PhotoPrism on the Core. One girl has his smile. Grandpa recognises her. It’s Grandma.

| Check | Assessment |
| --- | --- |
| Character | Chidi compares a smile and Grandpa recognises Grandma: a loving intergenerational moment. |
| App | PhotoPrism browsing of supplied old scans fits; Grandpa, not software, identifies the person. |
| Scene | Actual loveseat suits family viewing; no TV or displayed photo prop is required. |
| Issue | No automatic scanner or facial-recognition integration is asserted by ordinary language about old scans. |
| Recommendation | Keep this reveal and the narrow Google Photos comparison. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/12-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/12-mobile.jpg>) |

### 13 · The school run follows sports day

`living-week` · **Keep**

**Current caption:** At the loveseat, Emeka adds Chidi’s sports day to the family calendar and shifts the school run. Baikal syncs the changes to both phones.

| Check | Assessment |
| --- | --- |
| Character | Emeka coordinates sports day and the school run for his grandchild. |
| App | Baikal syncs a calendar through compatible clients; the body does not say it is a phone editing app. |
| Scene | Living-room/loveseat setting fits an offscreen calendar check. |
| Issue | Client/account setup is assumed rather than tested, but the described server/client division is sensible. |
| Recommendation | Keep the calendar task; no new account, service or feature is needed. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/13-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/13-mobile.jpg>) |

### 14 · Plantain and tomato paste

`kitchen-list` · **Keep**

**Current caption:** At the fridge, Emeka adds plantain to the shared KitchenOwl list. By the time he checks it again, Ngozi has added tomato paste from the loveseat.

| Check | Assessment |
| --- | --- |
| Character | Both grandparents contribute to one shopping list from different places. |
| App | KitchenOwl is designed for household groceries and shared lists. |
| Scene | Actual fridge and nearby loveseat support the two actions. |
| Issue | No physical fridge-list prop or automatic recipe transfer is claimed. |
| Recommendation | Keep the plantain/tomato-paste exchange without adding cultural biography. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/14-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/14-mobile.jpg>) |

### 15 · The bus shelter needs a bench

`kitchen-reply` · **Revise**

**Current caption:** Emeka tells Crumpet about the missing bench. Crumpet drafts a note to the parish council. Emeka reads it at the counter and sends it himself.

**Agent dialogue (current source):** The note is short and polite. Change a word if you like, then send it.

| Check | Assessment |
| --- | --- |
| Character | Emeka’s practical bus-shelter observation fits his established work history without inventing a new role. |
| App | Hermes drafts from his supplied observation; Emeka reads and sends the note. |
| Scene | Counter exists; the bus shelter can be an offscreen subject. |
| Issue | The digital personal name remains twice in the body. |
| Recommendation | Apply nwachukwu-01; retain the supplied input, human check/send and exact chat-service note. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/15-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/15-mobile.jpg>) |

### 16 · Emeka cooks to his own music

`kitchen-music` · **Keep**

**Current caption:** While the stew simmers on the range, Emeka plays highlife albums from his own collection. Jellyfin serves them from the Core to the phone beside the kettle.

| Check | Assessment |
| --- | --- |
| Character | Cooking to his own albums fits Emeka’s stated household activity and authored music choice. |
| App | Jellyfin can serve owned music to a client phone; no commercial catalog or automatic integration is promised. |
| Scene | The full frame shows the pot/range and kettle. A narrated phone need not be a rendered demo prop. |
| Issue | The actual body is a bounded music-to-phone task; broad catalog wording is not evidence of a demonstrated every-device deployment. |
| Recommendation | Keep the own-collection music example and Plex mapping; no ancestry or additional taste should be inferred. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/16-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/16-mobile.jpg>) |

### 17 · One day left on the warranty

`table-papers` · **Keep**

**Current caption:** The kettle breaks on the last day of its warranty. At the table, Ngozi finds the receipt she filed in Papra on the Core.

| Check | Assessment |
| --- | --- |
| Character | Ngozi retrieving a filed receipt fits her organising experience. |
| App | Papra’s archive target is well suited to infrequently needed warranty paperwork. |
| Scene | Actual trestle table and existing kitchen kettle support the example. |
| Issue | The receipt was explicitly filed earlier; no scanner integration or automatic warranty decision is claimed. Last warranty day and one day left are compatible ordinary language. |
| Recommendation | Keep this concrete retrieval motivation and Google Drive mapping. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/17-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/17-mobile.jpg>) |

### 18 · Ngozi sorts the household bills

`table-budget` · **Keep**

**Current caption:** Ngozi used to keep the church accounts. At the trestle table, she enters this month’s bills in Firefly III and sorts them by budget.

| Check | Assessment |
| --- | --- |
| Character | The retired treasurer applies existing record-keeping experience to household bills. |
| App | Manual entry and budgeting fit Firefly III; no bank import, financial advice or savings promise is made. |
| Scene | Actual trestle table fits the paperwork task. |
| Issue | No requirement to infer current church finances or a paid bank connection. |
| Recommendation | Keep the household scope and manual entry; treat bills as ordinary expense records rather than inventing a new accounting workflow. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/18-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/18-mobile.jpg>) |

### 19 · An agenda for the hall committee

`table-agenda` · **Revise**

**Current caption:** Ngozi opens LibreOffice in her browser to draft the hall committee’s agenda. She saves the document on the Core.

| Check | Assessment |
| --- | --- |
| Character | Committee agenda drafting follows Ngozi’s existing hall-booking thread. |
| App | The browser-accessible LibreOffice package fits document editing and supports PDF export. |
| Scene | Full frame 19 shows the trestle table; no desk is invented. |
| Issue | The linked next step would be clearer with an explicit PDF export, rather than just saving an unspecified document. |
| Recommendation | Apply the small handoff clarification in nwachukwu-05; retain the suite and committee purpose. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/19-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/19-mobile.jpg>) |

### 20 · One file for the committee

`table-booking` · **Revise**

**Current caption:** The hall booking has a new date. Ngozi puts the confirmation behind the agenda in Stirling-PDF. She sends the committee one file for the meeting.

| Check | Assessment |
| --- | --- |
| Character | Ngozi combines meeting paperwork and sends it herself, fitting the established committee task. |
| App | Stirling-PDF merging fits once the agenda and confirmation are supplied as PDF inputs. |
| Scene | Same trestle table continues the paperwork sequence. |
| Issue | Manual input/output handoff is implicit; no automatic app connection is explicitly claimed. |
| Recommendation | Apply nwachukwu-05: upload/select the PDFs, merge in order, download and send. Keep the existing apps and controls. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/20-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/20-mobile.jpg>) |

### 21 · Chidi counts the green tomatoes

`garden-journal` · **Keep**

**Current caption:** Chidi counts thirteen green tomatoes, up from nine. Emeka adds a row in Grist on the Core, with one column for each plant.

| Check | Assessment |
| --- | --- |
| Character | Chidi counts tomatoes and Emeka records them; both have concrete roles. |
| App | Grist rows/columns can track plant counts over time without premium formulas or automated sensing. |
| Scene | Actual patio/garden supports outdoor observation; every crop need not be a rendered interactive prop. |
| Issue | The child is observing, not being required to administer a database. A prior count is a sensible saved example. |
| Recommendation | Keep the thirteen-versus-nine observation, manual row and plant columns. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/21-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/21-mobile.jpg>) |

### 22 · Who took the ripe tomatoes?

`garden-camera` · **Verify**

**Current caption:** Who’s been at the tomatoes? Emeka chose Frigate over Ring to record patio footage on his Core. A squirrel fills the frame.

| Check | Assessment |
| --- | --- |
| Character | Emeka investigates a practical garden question, continuing his tomato interest. |
| App | Frigate can record a configured compatible camera; no automatic squirrel classification is stated. |
| Scene | Full frame 22 establishes a brick patio, not a camera feed, squirrel clip or running recorder. |
| Issue | Hardware/feed/recording setup is unverified; the author note does not accurately describe the actual caption. |
| Recommendation | Apply nwachukwu-04, retaining the mystery and human observation of footage. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/22-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/22-mobile.jpg>) |

### 23 · A job for the tallest tomatoes

`garden-trusses` · **Revise**

**Current caption:** The tallest tomato plant leans over the deck. Emeka adds canes to his garden checklist in Jotty. Chidi finds enough string for all three plants.

| Check | Assessment |
| --- | --- |
| Character | Emeka plans plant support and Chidi helps with string: warm joint gardening. |
| App | Jotty’s lightweight checklist fits this small practical job. |
| Scene | The resolved surface is a visible brick patio, not a deck. |
| Issue | Only the surface wording needs correction; there is no need to manufacture missing tomato/cane animations. |
| Recommendation | Apply nwachukwu-06: use patio in prose and keep all anchor/camera values and the existing checklist task. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/23-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/23-mobile.jpg>) |

### 24 · A biscuit still at stake

`outro-street` · **Keep**

**Current caption:** The tomato mystery is solved. Chidi still has a whale story to finish before the weekend.

| Check | Assessment |
| --- | --- |
| Character | The tomato mystery and unfinished whale story recall Emeka and Chidi’s earlier moments. |
| App | Recaps the authored recording/listening scenario without a new capability. |
| Scene | Street/home aerial fits the closing overview. |
| Issue | No room-beat doer rule applies. The conditional camera premise is handled upstream; the separate closing has the CTA mismatch. |
| Recommendation | Keep the warm callback and film flag; correct the separate closing invitation under nwachukwu-08. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/24-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/screenshots/nwachukwu/24-mobile.jpg>) |

## Closing review

**Current closing:** Keep receipts, family photos and favourite stories on a Companion Core at home. Browse the Companion Hub store and pick your first apps.

**Revise:** The first sentence fits the household’s established receipts, photos and stories. The store-shopping invitation conflicts with the existing See Companion Core hardware button.

**Recommendation:** Apply nwachukwu-08 to the invitation alone, preserving the button label/destination and engine-managed signoff. Keep outro-street’s affectionate biscuit and tomato callback.

## Ten derived scene-video scripts

These are current plans cut from the tour. They are not ten newly rendered, independently voiced UnCloud episodes. Their issues generally inherit the source-stop issues. A short intentional excerpt is distinguished from a contradiction.

### 01 · Chidi bets a biscuit

`nwachukwu-scene-01-kids-lookup` · 16.27 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kids-lookup | Chidi picks a whale story from the family’s Audiobookshelf library on the Core. He bets Grandpa a biscuit he’ll finish listening before the weekend. | Audiobookshelf, alternative to Audible | — |

**Issue:** The whale story and biscuit wager fit Chidi and the family library. No privacy assurance appears in this excerpt.

**Recommendation:** Keep the hook, own-library task and Audiobookshelf/Audible comparison.

### 02 · Plantain and tomato paste

`nwachukwu-scene-02-kitchen-list` · 17.07 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kitchen-list | At the fridge, Emeka adds plantain to the shared KitchenOwl list. By the time he checks it again, Ngozi has added tomato paste from the loveseat. | KitchenOwl | — |

**Issue:** The two grandparents’ shared list is coherent and uses the actual fridge setting.

**Recommendation:** Keep both contributions, KitchenOwl and the existing end CTA.

### 03 · One day left on the warranty

`nwachukwu-scene-03-table-papers` · 16.27 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| table-papers | The kettle breaks on the last day of its warranty. At the table, Ngozi finds the receipt she filed in Papra on the Core. | Papra, alternative to Google Drive | — |

**Issue:** Papra retrieving a receipt already filed fits its archive target and Ngozi’s role.

**Recommendation:** Keep the warranty motivation and Papra/Google Drive mapping.

### 04 · Who took the ripe tomatoes?

`nwachukwu-scene-04-garden-camera` · 15.47 s · **Verify**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| garden-camera | Who’s been at the tomatoes? Emeka chose Frigate over Ring to record patio footage on his Core. A squirrel fills the frame. | Frigate, alternative to Ring | — |

**Issue:** The part describes patio recording but has no camera/setup note. A compatible stream, recording settings and retained clip are unverified.

**Recommendation:** Apply nwachukwu-04 with human footage review and a short camera/recording qualification; preserve the Ring mapping.

### 05 · Chidi hears the chapter read aloud

`nwachukwu-scene-05-kids-reader` · 17.87 s · **Verify**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kids-reader | On the rug by the toy box, Chidi settles into a chapter, and Koodo Reader reads it aloud. The family’s ebooks sit in one library on the Core. | Koodo Reader, alternative to Kindle | — |

**Issue:** Read-aloud is appropriate; the blanket Core-library statement depends on the selected storage source and applicable installed sync licence.

**Recommendation:** Apply nwachukwu-02 while retaining the chapter, toy-box scene and Kindle comparison.

### 06 · Grandpa’s tortoise stories play again

`nwachukwu-scene-06-kids-stories` · 16.67 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kids-stories | After school, Chidi stretches out on his bed. He picks a recording from the family collection in mStream. Grandpa’s tortoise has another trick to try. | mStream, alternative to Apple Music | — |

**Issue:** A family spoken recording is a valid personal-audio use of mStream and fits Chidi’s after-school story.

**Recommendation:** Keep the familiar story; do not infer a real pet or a streaming-catalog replacement.

### 07 · A backup of the family files

`nwachukwu-scene-07-living-backup` · 15.87 s · **Verify**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-backup | On the first Saturday, Ngozi backs up the family files. Duplicati encrypts them on the Core before copying them to a local disk. | Duplicati, alternative to Backblaze | — |

**Issue:** Local encrypted backup is supported, but source/destination access and the configured job remain unverified.

**Recommendation:** Apply nwachukwu-03, keeping selected family files and the local disk without offsite-protection equivalence.

### 08 · A change to the hall booking

`nwachukwu-scene-08-living-draft` · 17.47 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-draft | Ngozi types three lines about the new booking. Gingersnap drafts a reply using the Core’s local model. Ngozi reads it on the loveseat and sends it herself. | Hermes | Messages pass through the chat service you choose. |

**Issue:** The part still names the agent. Supplied booking notes, human reading/sending and the actual chat-service note are already sound.

**Recommendation:** Apply nwachukwu-01; retain the exact disclosure, bounded handoff and real software attribution.

### 09 · Who has Chidi’s smile?

`nwachukwu-scene-09-living-photos` · 16.27 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-photos | On the loveseat, Chidi browses old family photos scanned into PhotoPrism on the Core. One girl has his smile. Grandpa recognises her. It’s Grandma. | PhotoPrism, alternative to Google Photos | — |

**Issue:** The family-photo reveal fits PhotoPrism browsing and leaves identity recognition to Grandpa.

**Recommendation:** Keep the human reveal and narrow Google Photos comparison; no automated identity claim is needed.

### 10 · The school run follows sports day

`nwachukwu-scene-10-living-week` · 16.27 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-week | At the loveseat, Emeka adds Chidi’s sports day to the family calendar and shifts the school run. Baikal syncs the changes to both phones. | Baikal, alternative to Google Calendar | — |

**Issue:** The calendar example correctly describes Baikal syncing changes to client phones.

**Recommendation:** Keep the sports-day coordination and Google Calendar mapping; client configuration is not operationally certified.

## Character ads

### Ngozi · nwachukwu-ngozi

**Current hook:** One day left on the warranty

**Current captions:** The kettle breaks on the last day of its warranty. At the table, Ngozi finds the receipt she filed in Papra on the Core.

**Keep:** Single-part table-papers ad fits Ngozi’s role and Papra’s archive purpose. It refers to a receipt already filed and makes no scanning or automated-claim promise.

**Recommendation:** Keep the warranty hook, caption, Papra/Google Drive task comparison, disclosures and See Companion Core CTA. Ready is planning metadata, not proof of a rendered master.

### Emeka · nwachukwu-emeka

**Current hook:** Plantain and tomato paste

**Current captions:** At the fridge, Emeka adds plantain to the shared KitchenOwl list. By the time he checks it again, Ngozi has added tomato paste from the loveseat.

**Keep:** Single-part kitchen-list ad gives Emeka the first shopping addition and Ngozi the second. This is coherent family cooperation, not a conflicting ad attribution.

**Recommendation:** Keep the shared list, actual items, KitchenOwl, disclosures and Core CTA; do not force a sole actor or add cultural biography.

### Chidi · nwachukwu-chidi

**Current hook:** Chidi bets a biscuit

**Current captions:** Chidi picks a whale story from the family’s Audiobookshelf library on the Core. He bets Grandpa a biscuit he’ll finish listening before the weekend.

**Keep:** Single-part kids-lookup ad is an age-appropriate family-audiobook wager. The hidden no-log assurance is not in its caption.

**Recommendation:** Keep the biscuit hook, family library, Audiobookshelf/Audible comparison, disclosures and Core CTA; no new child-access rule is needed.

## Short-film selection

**Revise:** The eight selected beats are ftue-delivery, ftue-plug-in, ftue-hello, kids-lookup, kitchen-list, table-papers, garden-camera and outro-street. They give a coherent family arc and preserve the biscuit/tomato callbacks. The greeting still contains a digital identity; the camera setup remains Verify. The bake/snapshot estimate is 85.75 seconds with voiceSha null, not verified final speech or a new independent short master.

**Recommendation:** Keep the selection, order and film flags. Apply nwachukwu-01’s identity removal, scope the camera under nwachukwu-04, and align the closing under nwachukwu-08. Preserve named family setup, the existing disclosures and human observation. Parent can regenerate captions and timing after authorized copy edits without changing spatial paths.

| Selected stop | Current caption |
| --- | --- |
| ftue-delivery | A parcel waits on the top step. Emeka carries the Companion Core to the shelf Ngozi has cleared. |
| ftue-plug-in | Ngozi plugs in the cable, and Chidi presses the button. The Core wakes and opens its own Wi-Fi network. |
| ftue-hello | From the loveseat, Ngozi sends her first message to the agent she named Gingersnap. The reply comes from the Core nearby. |
| kids-lookup | Chidi picks a whale story from the family’s Audiobookshelf library on the Core. He bets Grandpa a biscuit he’ll finish listening before the weekend. |
| kitchen-list | At the fridge, Emeka adds plantain to the shared KitchenOwl list. By the time he checks it again, Ngozi has added tomato paste from the loveseat. |
| table-papers | The kettle breaks on the last day of its warranty. At the table, Ngozi finds the receipt she filed in Papra on the Core. |
| garden-camera | Who’s been at the tomatoes? Emeka chose Frigate over Ring to record patio footage on his Core. A squirrel fills the frame. |
| outro-street | The tomato mystery is solved. Chidi still has a whale story to finish before the weekend. |

## Recommended next update

- Remove both agent identities/personality fields and all three affected-stop prose references plus the self-naming dialogue under nwachukwu-01. Retain human names, product names, operational boundaries and legacy IDs.
- Scope the selected Core ebook library and configured encrypted local backup under nwachukwu-02 and nwachukwu-03. Keep unresolved installed-version, licence, mount and key questions as Verify rather than claiming tests passed.
- Clarify Emeka reviewing his configured camera’s recorded patio clip and correct the mismatched Frigate author note under nwachukwu-04. Retain the human tomato mystery without inventing an object-detection promise.
- Make the short agenda PDF handoff explicit under nwachukwu-05 and replace prose deck with patio under nwachukwu-06. Preserve apps, anchor IDs and all interactions.
- Correct the hidden child-app/count/privacy note under nwachukwu-07. Keep the age-appropriate listening stories, family supervision intent and absence of an agent for Chidi.
- Align the closing invitation with the unchanged Core hardware CTA under nwachukwu-08. Preserve warm named first-run and outro participation.
- Parent can propagate final authorized text and existing notes/chips into all ten derived plans, three ads and the selected film. Script regeneration does not establish an audiovisual master or a live household app session.

## Product evidence

- [Koodo Reader: Docker deployment](https://koodoreader.com/en/document/deploy-docker): Web storage defaults to the browser; selecting the configured Docker data source can put the library on the server. The Hub package enables that server and persists uploads. This supports Core storage as a possibility, not proof of the family’s selected source or saved books.

- [Koodo Reader: FAQ](https://koodoreader.com/en/faq): Distinguishes optional cloud Koodo Sync and current trial/paid synchronization boundaries. Check the installed version’s applicable storage/sync licence; basic reading and read-aloud should not be declared paid or unsupported merely because synchronization has a licence boundary.

- [Duplicati: set up a backup](https://docs.duplicati.com/getting-started/set-up-a-backup-in-the-ui): A backup job selects its source, destination, encryption/passphrase and schedule. Naming a local disk does not establish mounted family folders or a completed backup. These are household setup questions, not a failure of encrypted backup capability.

- [Frigate: getting started](https://docs.frigate.video/guides/getting_started/): Frigate needs a configured camera stream and recording configuration to retain footage. The package and patio still cannot establish a connected camera or recorded squirrel clip. The scene can remain human review of footage; it need not promise automatic squirrel classification.

- [Baikal: official introduction](https://sabre.io/baikal/): Baikal is a CalDAV/CardDAV server used with compatible calendar clients. The calendar-to-two-phones premise fits this architecture; the source does not claim Baikal itself is a phone calendar editor. Client/account configuration was not tested.

- [LibreOffice: export as PDF](https://help.libreoffice.org/latest/en-GB/text/shared/01/ref_pdf_export.html): LibreOffice can explicitly export a document as a PDF. This supports a concise manual handoff from the drafted agenda to the existing PDF-merging task; it does not establish an automatic connection between the two packaged apps.

- [Audiobookshelf: API reference](https://api.audiobookshelf.org/): Documents per-user listening sessions, listening statistics and media progress. This makes a blanket no-listening-log assurance inappropriate without setup evidence. It does not prove a named child account exists or require adding one.

## Limits

- Only this Batch05 audit JSON was written during the review. Nwachukwu production source, bake, house/plan, catalog, packages, manifests, Desktop material and captures were read only. Kamau’s phase-one source/resolutions remain frozen; parent owns their integration and any final refinements.
- Reviewed the complete family story and three cast records, both companion jobs/limits/runtime/voice/memory records, seven chapters, all 24 stops, three authored say lines, seven author notes, closing, ten exact snapshot cuts, all three current ads and the eight-beat film. There is no separate profile-bio/day-outline field or detail panel in this legacy source; none is required or proposed.
- Viewed both contact sheets: /home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/contact-sheets/nwachukwu-desktop.jpg and nwachukwu-mobile.jpg. Full frames inspected under the same Batch05 screenshots/nwachukwu folder: 08-desktop.jpg, 10-desktop.jpg, 16-desktop.jpg, 19-desktop.jpg, 20-mobile.jpg, 21-mobile.jpg, 22-desktop.jpg and 23-mobile.jpg.
- frames.json contains all 24 stop IDs in both desktop and mobile: 48 base captures, no More panels, no demo pins, zero reported horizontal overflow and zero target overlap. Parent reports no out-of-viewport cards. Bounded internal card scrolling is not page overflow; cropped initial footers alone are not an inaccessible-text finding. Still poses and UI measurements do not certify all transitions, accessibility, geometry, app operation or a release.
- Actual props checked include the shelf/Core, low bookshelf, toy box, single bed, room rugs, loveseat, kettle/range/fridge, trestle table and brick patio. The toy-box close-up does not show every part of the Kids Corner rug; a rug exists in that room, so no missing-rug contradiction was inferred. Phones, people, saved documents, garden crops and camera footage may be narrated offscreen; no rendered humans or dedicated prop/app demos are expected.
- The patio/deck wording is a concrete surface mismatch supported by both house data and the view. In contrast, the local backup disk is not stated to sit beside the Core, so its absence from the shelf close-up is not a missing-prop finding. The garden camera and squirrel are a narrated recording scenario, not a claim that the 3D view displays live video.
- The source is a room-led routine montage: first Saturday, after school, sports day and a before-weekend listening wager need not be one continuous day. The kettle may work during cooking and break in a later example. Existing food, music, committee/church work and story choices are authored interests, not evidence for further cultural biography, a pet, household income or absent relatives’ circumstances.
- Seven focused primary sources address storage/licensing, backups, camera configuration, calendar architecture, PDF export and listening records. Other app-fit decisions use the actual catalog/media/package evidence; not every app was independently researched or tested. No installed applications, accounts, camera streams, mounts, licences, speech voices or real files were operated or configured.
- Current sibling packages support possibilities rather than proving deployments. Koodo’s server storage is enabled and persisted in its package; the selected data source/licence remain Verify. Duplicati exposes only its state mount in the examined compose. Frigate persists config and recordings but needs a configured camera and recording policy. Catalog/package versions also differ for Frigate (0.18.0 versus 0.16.4), Duplicati (2.4.0.0 versus 2.3.0.4), Baikal and Audiobookshelf; no version-specific installed behavior is certified.
- Baikal’s compatible calendar clients are a normal implied part of the explicitly server-based calendar example; it was not treated as a fictional calendar editor or product failure. mStream can play the supplied family audio collection; the tortoise story is not evidence of a real pet or a culturally inferred tradition. PhotoPrism’s old scans are supplied pictures and Grandpa performs the recognition; no automatic scanner or identity integration is assumed.
- The exact snapshot includes each part’s text, chips, note, hook and end panel. Scene 08 carries the chat-service note and real software attribution. Camera scene 04 actually has a null part note; its hidden author note is not that on-card qualification. The hidden no-listening-log assurance likewise is not spoken by the sound whale-story excerpt.
- All ten cuts are derived plans with estimated durations of 15.47–17.87 seconds, not ten independently voiced 18-second masters. The three current manifest ads are nwachukwu-ngozi, nwachukwu-emeka and nwachukwu-chidi; ready labels are planning metadata. existing-media.json is empty and parent’s repository/Desktop search found no matching local MP4/WebM. No media discovery or new renders were run for this audit.
- App media includes generic Grist and LibreOffice QA welcome/start screenshots, not recordings of this family’s tasks. Relevant Duplicati, Koodo Reader, Frigate, Baikal, Audiobookshelf and other entries mostly offer logos without accepted task screenshots. Such assets do not prove books, backups, streams, records or saved outputs exist.
- cost-reference.json supplies a historical modelled construction comparison, not a current quote, household wealth or narrative fact. No new saving figure or unrelated service comparison is recommended. Existing Hub app $0/Privacy & costs UI does not establish that hardware, disks, cameras, optional synchronization or every compared service is free.
- Keep means the editorial premise is sound, Verify retains a specific household-configuration question, and Revise identifies a copy issue. Successful captures and Keep rows are independent of real-app, deployment, speech, geometry and release certification.

[Desktop contact sheet](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/contact-sheets/nwachukwu-desktop.jpg>) · [Mobile contact sheet](</home/liam/Desktop/Featured family script review/Archive/Batch 05 before copy update/contact-sheets/nwachukwu-mobile.jpg>)
