> Historical audit: recommendations were implemented in the [Batch 04 copy update](../family-copy-update-batch-04-2026-12-18/whitaker.md). Images below preserve the pre-update state; the current Desktop Batch 04 folder contains the revised copy.

# Whitaker · Yellow Family Home · critical script review

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Review and recommendations only. Current source copy is quoted below. Apps, scenes, interactions and production scripts have not been rewritten in this audit.

The family story fits Hannah's bookkeeping, Callum's care of Alfie, and seven-year-old Nell's learning. The room sequence and inspected desktop/mobile views support the domestic setting. Retain the existing apps, scenes and interactions. Revise the two digital personas, several small story-payoff and locale details, and the Hub-store invitation that leads to Core hardware. Calendar sharing, invoice workflow input, fan control and reader storage remain household-setup verification questions. These are script recommendations, not findings that the products failed.

## Reference facts and current copy

| Detail | Reference |
| --- | --- |
| Home | Yellow Family Home |
| Family / source variant | Whitaker · whitaker |
| Estimated construction comparison | $310,000; approximately 179 m² / 1,928 sq ft of modeled indoor rooms. Historical 2024 benchmark, not a current valuation or fixed story fact. [Method](cost-reference.json). |
| Current headline | Two parents, two small children and one Companion Core in a yellow house. |
| Current family introduction | Hannah keeps the books for small local businesses at the dining table. Callum is at home with Alfie, who is one, and Nell, seven, asks her questions upstairs. One Companion Core holds the invoices, the photos and the shopping list. |
| Source | [content/families/whitaker.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/whitaker.json) |
| Camera lock | [content/families/whitaker.bake.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/whitaker.bake.json) |
| Tour on published site | [Published scene](https://homes.ci.computer/room-creator?mode=view&house=familyhome&family=whitaker) · may differ from the captured local build. |

Home, cast, roles, existing apps and scene elements are retained for any later copy pass. Headlines and captions are current editorial copy, not immutable facts. Construction estimates must not be used to infer family income or a real location.

## People and established interests

| Person | Age / role | Work | Authored profile or interests |
| --- | --- | --- | --- |
| Hannah | 35 / parent | self-employed bookkeeper | Interests are established by the actions in the tour, not inferred from the name or surname. |
| Callum | 37 / parent | at home with Alfie | Interests are established by the actions in the tour, not inferred from the name or surname. |
| Nell | 7 / child | primary school | Interests are established by the actions in the tour, not inferred from the name or surname. |
| Alfie | 1 / baby | — | Interests are established by the actions in the tour, not inferred from the name or surname. |

Agent/device names and personalities in the quoted source are legacy copy to review. Recommendations use the agent, the local model, Companion Core or the software product name. Actual people retain their names.

## What works

- Both parents contribute to work, care and family life. Nell participates with adult help; Callum explicitly operates the music app for baby Alfie.
- The PDF split, saved monthly statement and later file retrieval form a sensible manual sequence. No automatic Stirling-PDF/Nextcloud integration needs to be inferred.
- Akaunting prepares Hannah's own service invoice; VaultWarden retrieves a password before Hannah reads a separate statement. Neither app is credited with doing the other's work.
- BookStack holds cookbook pages while Callum separately adds ingredients to KitchenOwl. A family wiki is a reasonable use of its book/chapter/page features.
- The living-room crib, loveseat, dining trestle table, kitchen fixtures, raised beds, greenhouse, children's desk, bed/teddy and nursery crib have house or visual support.
- The selected scenes retain human approval of drafted messages and avoid invented subscription savings. Existing comparisons are useful at the task level.
- The setup is warm and coherent: Callum brings the Core in, Nell helps with the guide and button, and Hannah connects it. First-run and outro participation needs no actor-badge correction.

## Findings and recommendations

### whitaker-01 · P1 · members[].companion; ftue-hello; kitchen-lunch; dining-reminder; associated dialogue and derived copy

Confirmed editorial conflict: both companion profiles retain personal names and personality traits. The greeting and two later scenes use those identities in visible titles, narration or dialogue, even if the UI labels the speaker generically.

**Recommendation:** Remove companion name and personality keys. Use an unnamed agent or the real product name Hermes in prose. Retain operational jobs, runtime, voice, memory, limits, human names and all IDs. Keep the greeting warm and preserve Hannah's and Callum's review-and-send responsibility.

**Evidence:** [content/families/whitaker.json:28](</home/liam/devel/ci/CI-Virtual-Home/content/families/whitaker.json:28>); [content/families/whitaker.json:31](</home/liam/devel/ci/CI-Virtual-Home/content/families/whitaker.json:31>); [content/families/whitaker.json:50](</home/liam/devel/ci/CI-Virtual-Home/content/families/whitaker.json:50>); [content/families/whitaker.json:53](</home/liam/devel/ci/CI-Virtual-Home/content/families/whitaker.json:53>); [content/families/whitaker.json:240](</home/liam/devel/ci/CI-Virtual-Home/content/families/whitaker.json:240>); [content/families/whitaker.json:489](</home/liam/devel/ci/CI-Virtual-Home/content/families/whitaker.json:489>); [content/families/whitaker.json:613](</home/liam/devel/ci/CI-Virtual-Home/content/families/whitaker.json:613>); [reference/story/family-audit-batch-04-2026-12-18/mechanical-findings.json:1](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-04-2026-12-18/mechanical-findings.json:1>)

### whitaker-02 · P2 · living-week.popup.body; derived scene 05

Setup unverified: Baikal can serve calendars to compatible clients, but the package and scene do not establish the shared calendar, permissions or configured phone client behind 'syncs the calendar to Callum's phone'.

**Recommendation:** Keep the school-run motivation. Describe Hannah and Callum checking their shared calendar through connected calendar clients, or briefly qualify that connection in a note. Verify client setup separately; do not imply that installing the server connects phones or exposes Hannah's client records.

**Evidence:** [content/families/whitaker.json:300](</home/liam/devel/ci/CI-Virtual-Home/content/families/whitaker.json:300>); [content/story/catalog-apps.json:2558](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:2558>); [../CI-Marketplace/apps/baikal/docker-compose.json:34](</home/liam/devel/ci/CI-Marketplace/apps/baikal/docker-compose.json:34>); [../CI-Marketplace/apps/baikal/docker-compose.json:40](</home/liam/devel/ci/CI-Marketplace/apps/baikal/docker-compose.json:40>); [reference/story/family-audit-batch-04-2026-12-18/script-snapshot.json:2134](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-04-2026-12-18/script-snapshot.json:2134>)

### whitaker-03 · P3 · living-photos; outro-street; scene 01; Callum ad; selected film

Small narrative gap: Callum films the first steps and says why he chose Immich, while the outro treats that particular film as already on the Core. The upload or backup step remains implicit.

**Recommendation:** Make Callum back up this clip, or select its album for backup, before the closing payoff. Retain the first-steps moment and loveseat. Do not claim instant background completion or that choosing Immich migrates existing videos.

**Evidence:** [content/families/whitaker.json:343](</home/liam/devel/ci/CI-Virtual-Home/content/families/whitaker.json:343>); [content/families/whitaker.json:908](</home/liam/devel/ci/CI-Virtual-Home/content/families/whitaker.json:908>); [content/story/ads.json:8707](</home/liam/devel/ci/CI-Virtual-Home/content/story/ads.json:8707>); [reference/story/family-audit-batch-04-2026-12-18/script-snapshot.json:2020](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-04-2026-12-18/script-snapshot.json:2020>)

### whitaker-04 · P3 · kitchen-list.popup.body; scene 02; selected film

Minor clarity/polish: the caption already shows Nell suggesting bananas and Callum adding them. Its broad second sentence about everyone adds little and is less precise than the named action; this is not evidence that baby Alfie operates an app.

**Recommendation:** Keep Nell calling out bananas and Callum adding them. Use the remaining words for the shared-list benefit on the Core. Do not impose an unsupported age restriction or remove Alfie from the family context.

**Evidence:** [content/families/whitaker.json:421](</home/liam/devel/ci/CI-Virtual-Home/content/families/whitaker.json:421>); [reference/story/family-audit-batch-04-2026-12-18/script-snapshot.json:2050](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-04-2026-12-18/script-snapshot.json:2050>)

### whitaker-05 · P2 · dining-reminder.popup; scene 10

Setup unverified: the n8n package supplies an automation runtime and database, not this invoice input or a ready-made connection to the preceding billing example. The existing human checks and manual sending are sound.

**Recommendation:** Identify a supplied, checked overdue-invoice list as the configured workflow's input. Keep Hannah checking each amount and sending every reminder. Use Hermes to identify the existing secondary app after removing its persona. Do not add an undeclared app name, automatic billing integration or automatic sender. Older overdue invoices can remain separate from the newly prepared bakery invoice.

**Evidence:** [content/families/whitaker.json:579](</home/liam/devel/ci/CI-Virtual-Home/content/families/whitaker.json:579>); [content/families/whitaker.json:614](</home/liam/devel/ci/CI-Virtual-Home/content/families/whitaker.json:614>); [content/families/whitaker.json:619](</home/liam/devel/ci/CI-Virtual-Home/content/families/whitaker.json:619>); [../CI-Marketplace/apps/n8n/docker-compose.json:5](</home/liam/devel/ci/CI-Marketplace/apps/n8n/docker-compose.json:5>); [../CI-Marketplace/apps/n8n/docker-compose.json:67](</home/liam/devel/ci/CI-Marketplace/apps/n8n/docker-compose.json:67>); [reference/story/family-audit-batch-04-2026-12-18/script-snapshot.json:2282](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-04-2026-12-18/script-snapshot.json:2282>)

### whitaker-06 · P2 · garden-fan.popup.body and related author note

Setup unverified: the greenhouse is real scene context, but no connected fan, supported integration or working ten-o'clock automation is established. Home Assistant itself can run locally; an attached device's cloud requirements are a separate question.

**Recommendation:** Keep the greenhouse and timed ventilation purpose. Scope the action to a compatible connected fan, with a short configuration note if needed. Keep the no-cloud statement limited to Home Assistant and verify the device path and local schedule separately. Do not promise energy savings or add a prop demonstration.

**Evidence:** [content/families/whitaker.json:781](</home/liam/devel/ci/CI-Virtual-Home/content/families/whitaker.json:781>); [content/families/whitaker.json:940](</home/liam/devel/ci/CI-Virtual-Home/content/families/whitaker.json:940>); [content/houses/familyhome.json:3543](</home/liam/devel/ci/CI-Virtual-Home/content/houses/familyhome.json:3543>); [content/story/catalog-apps.json:1277](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:1277>); [../CI-Marketplace/apps/home-assistant/docker-compose.json:6](</home/liam/devel/ci/CI-Marketplace/apps/home-assistant/docker-compose.json:6>); [../CI-Marketplace/apps/home-assistant/docker-compose.json:15](</home/liam/devel/ci/CI-Marketplace/apps/home-assistant/docker-compose.json:15>)

### whitaker-07 · P3 · kids-lookup; scene 04; Nell ad; selected film

The title promises spelling-test practice, but the described payoff is only repeating a spoken word. Kokoro provides the read-aloud step; it is not described or packaged as a spelling assessor.

**Recommendation:** Keep Callum entering the words and Nell listening. Have Nell spell a word after hearing it, with Callum checking the supplied list, or narrow the title to pronunciation practice. Prefer the former to preserve the established spelling-test motivation. Do not give Kokoro grading or speech-recognition powers.

**Evidence:** [content/families/whitaker.json:816](</home/liam/devel/ci/CI-Virtual-Home/content/families/whitaker.json:816>); [content/families/whitaker.json:817](</home/liam/devel/ci/CI-Virtual-Home/content/families/whitaker.json:817>); [content/story/catalog-apps.json:8214](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:8214>); [../CI-Marketplace/apps/kokoro/docker-compose.json:6](</home/liam/devel/ci/CI-Marketplace/apps/kokoro/docker-compose.json:6>); [content/story/ads.json:8787](</home/liam/devel/ci/CI-Virtual-Home/content/story/ads.json:8787>); [reference/story/family-audit-batch-04-2026-12-18/script-snapshot.json:2107](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-04-2026-12-18/script-snapshot.json:2107>)

### whitaker-08 · P2 · kids-story.popup.body

Setup unverified: Core-hosted Koodo Reader does not by itself establish where the imported library or reading position is stored. The Hub package enables a persistent server path, but client data-source selection and reachable storage routes still matter.

**Recommendation:** Keep Nell reading to her teddy and the existing room/anchor. Say she reads an imported family book and returns to her saved place; make any Core-storage assertion conditional on the configured local data source. Verify book and progress persistence separately. Do not imply access to the Kindle catalogue or that a Pro upsell proves basic reading requires payment.

**Evidence:** [content/families/whitaker.json:861](</home/liam/devel/ci/CI-Virtual-Home/content/families/whitaker.json:861>); [content/story/catalog-apps.json:6481](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:6481>); [../CI-Marketplace/apps/koodo-reader/docker-compose.json:12](</home/liam/devel/ci/CI-Marketplace/apps/koodo-reader/docker-compose.json:12>); [../CI-Marketplace/apps/koodo-reader/docker-compose.json:40](</home/liam/devel/ci/CI-Marketplace/apps/koodo-reader/docker-compose.json:40>); [../CI-Marketplace/apps/koodo-reader/README.md:39](</home/liam/devel/ci/CI-Marketplace/apps/koodo-reader/README.md:39>); [../CI-Marketplace/apps/koodo-reader/README.md:81](</home/liam/devel/ci/CI-Marketplace/apps/koodo-reader/README.md:81>); [content/story/app-media.json:841](</home/liam/devel/ci/CI-Virtual-Home/content/story/app-media.json:841>)

### whitaker-09 · P2 · notes[5]: QA screenshots and 'no review items expected'

The internal author note treats QA screenshots as grounds to expect no review questions. Current approved media has no Memos screenshot; its rejected source is an account-creation form. The accepted Home Assistant image is a welcome page, not greenhouse fan operation. Historical QA capture existence is compatible with these limits.

**Recommendation:** Replace the blanket expectation with a precise internal evidence note: Memos account setup and Home Assistant welcome imagery do not verify these family workflows. Retain the correct nearest-garden-bed anchor explanation. This is an author-note correction, not a claim that the public Memos task is wrong.

**Evidence:** [content/families/whitaker.json:940](</home/liam/devel/ci/CI-Virtual-Home/content/families/whitaker.json:940>); [content/story/catalog-apps.json:7795](</home/liam/devel/ci/CI-Virtual-Home/content/story/catalog-apps.json:7795>); [content/story/app-media.json:987](</home/liam/devel/ci/CI-Virtual-Home/content/story/app-media.json:987>); [content/story/app-media.json:4369](</home/liam/devel/ci/CI-Virtual-Home/content/story/app-media.json:4369>); [content/story/app-media.json:626](</home/liam/devel/ci/CI-Virtual-Home/content/story/app-media.json:626>); [reference/story/family-audit-batch-04-2026-12-18/existing-media.json:1](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-04-2026-12-18/existing-media.json:1>)

### whitaker-10 · P2 · closing.body versus closing.cta

Confirmed destination mismatch: the closing invites browsing the Companion Hub store and choosing apps, but the actual button says 'See Companion Core' and opens https://ci.computer/core.

**Recommendation:** Change the invitation to exploring Companion Core for the household's invoices, photos, lists and books. Preserve the existing CTA label and destination. Avoid blanket privacy, price or migration promises, and leave the engine's signoff to the engine.

**Evidence:** [content/families/whitaker.json:928](</home/liam/devel/ci/CI-Virtual-Home/content/families/whitaker.json:928>); [content/families/whitaker.json:930](</home/liam/devel/ci/CI-Virtual-Home/content/families/whitaker.json:930>); [content/families/whitaker.json:931](</home/liam/devel/ci/CI-Virtual-Home/content/families/whitaker.json:931>)

### whitaker-11 · P2 · kitchen-lunch.popup; standalone derived scene 08

The whole tour discloses chat-service transport at ftue-hello, and scene 10 carries that note explicitly. Scene 08's actual per-part note is null, so the standalone invitation example loses the existing transport qualification. Its runtime attribution footer does not explain message transport.

**Recommendation:** Carry the existing concise chat-service disclosure into kitchen-lunch so its derived standalone cut retains it. Preserve the disclosures already present on the greeting and reminder, and keep Callum reading and sending the invitation himself.

**Evidence:** [content/families/whitaker.json:261](</home/liam/devel/ci/CI-Virtual-Home/content/families/whitaker.json:261>); [content/families/whitaker.json:461](</home/liam/devel/ci/CI-Virtual-Home/content/families/whitaker.json:461>); [content/families/whitaker.json:619](</home/liam/devel/ci/CI-Virtual-Home/content/families/whitaker.json:619>); [content/families/whitaker.json:939](</home/liam/devel/ci/CI-Virtual-Home/content/families/whitaker.json:939>); [reference/story/family-audit-batch-04-2026-12-18/script-snapshot.json:2224](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-04-2026-12-18/script-snapshot.json:2224>); [reference/story/family-audit-batch-04-2026-12-18/script-snapshot.json:2282](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-04-2026-12-18/script-snapshot.json:2282>)

### whitaker-12 · P3 · kitchen-vault.popup.body; derived scene 07

The phrase 'a few pounds short' introduces a currency-specific locale that conflicts with the requested American-family editorial brief. Names and the fictional address do not establish a different biography.

**Recommendation:** Use neutral wording such as 'a small shortfall'. Preserve the password lookup, Hannah's statement check and the fee explanation. Do not invent a currency conversion, new amount or location.

**Evidence:** [content/families/whitaker.json:429](</home/liam/devel/ci/CI-Virtual-Home/content/families/whitaker.json:429>); [reference/story/family-audit-batch-04-2026-12-18/script-snapshot.json:2194](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-04-2026-12-18/script-snapshot.json:2194>)

## Every stop: fixed scene and app details

| Stop | Headline | App | Person | Use | Scene description | Active element | Verdict | Recommendation |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | Callum has both arms full | Setup / family context | Family / not attributed | Approved setup or family context | First run; wide view of front door | front door; caption navigation only | Keep | Keep the warm arrival and existing controls. First-run is a phase label and needs no individual member tag. |
| 02 `ftue-unbox` | Nell reads the guide aloud | Setup / family context | Family / not attributed | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the shared setup. Do not remove the named human participation. |
| 03 `ftue-plug-in` | Nell presses the button | Setup / family context | Family / not attributed | Approved setup or family context | First run; close view of core | core; caption navigation only | Keep | Keep the copy and interaction values. |
| 04 `ftue-join` | Hannah joins it from her phone | Setup / family context | Family / not attributed | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the existing setup wording and phone rows. |
| 05 `ftue-pick` | The family picks its first apps | [Paperless-ngx](https://hub.ci.computer/store/paperless), [KitchenOwl](https://hub.ci.computer/store/kitchenowl) | Family / not attributed | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Retain the family choice and installation disclosure; preserve the existing apps and controls. |
| 06 `ftue-hello` | Biscotti says hello | [Hermes](https://hub.ci.computer/store/ci-hermes) | Hannah | an agent that runs on your Core and talks to you through the messaging platform you pick | First run; medium view of core | core; caption navigation only | Revise | Use an unnamed agent or Hermes and retain the greeting, human identity, speaker/approval IDs and transport note. |
| 07 `living-week` | The school run comes first | [Baikal](https://hub.ci.computer/store/baikal) | Hannah | a small CalDAV and CardDAV server for your calendars and contacts | The living room; medium view of sofa | sofa; caption navigation only | Verify | Keep the school-run check and scope the shared-calendar connection concisely. |
| 08 `living-photos` | Alfie's first steps | [Immich](https://hub.ci.computer/store/immich) | Callum | back up, search and organise your family photos and videos | The living room; wide view of loveseat | loveseat; caption navigation only | Revise | Add a short backup/upload action for this clip, retaining the moment and existing comparison. |
| 09 `living-pdf` | One month of bank statements | [Stirling-PDF](https://hub.ci.computer/store/stirling-pdf) | Hannah | merge, split, compress and convert PDFs on your own Core | The living room; close view of crib | crib; caption navigation only | Keep | Keep the manual split and limited-send motivation. |
| 10 `kitchen-list` | Nell calls out bananas | [KitchenOwl](https://hub.ci.computer/store/kitchenowl) | Callum | a shared grocery list, recipe book, meal planner for the household | Callum in the kitchen; medium view of breakfast bar | breakfast bar; caption navigation only | Revise | Keep the named exchange and tighten the second sentence around the shared list on the Core; no new household access rule is needed. |
| 11 `kitchen-vault` | Hannah checks the card fees | [VaultWarden](https://hub.ci.computer/store/vaultwarden) | Hannah | store every password in a vault you host; works with the Bitwarden apps | Callum in the kitchen; close view of counter run | counter run; caption navigation only | Revise | Use 'a small shortfall'; retain the human statement check and password-only role. |
| 12 `kitchen-lunch` | Sunday lunch with Callum's parents | [Hermes](https://hub.ci.computer/store/ci-hermes) | Callum | an agent that runs on your Core and talks to you through the messaging platform you pick | Callum in the kitchen; medium view of range | range; caption navigation only | Revise | Remove the persona, keep Callum checking and sending, and carry the concise chat-service note. |
| 13 `kitchen-meals` | Carrots for Alfie | [BookStack](https://hub.ci.computer/store/bookstack), [KitchenOwl](https://hub.ci.computer/store/kitchenowl) | Callum | write a wiki or a set of manuals in books, chapters and pages, with search and history | Callum in the kitchen; close view of fridge | fridge; caption navigation only | Keep | Keep both separate manual actions. KitchenOwl is already declared with this beat and named in its body. |
| 14 `dining-invoice` | Hannah bills the bakery | [Akaunting](https://hub.ci.computer/store/akaunting) | Hannah | invoicing, expenses, customers and profit and loss for a small business | Hannah at the dining table; medium view of trestle table | trestle table; caption navigation only | Keep | Keep the invoice task and scoped QuickBooks comparison. |
| 15 `dining-reminder` | Biscotti drafts three reminders | [n8n](https://hub.ci.computer/store/n8n), [Hermes](https://hub.ci.computer/store/ci-hermes) | Hannah | connect your apps with workflows | Hannah at the dining table; close view of trestle table | trestle table; caption navigation only | Revise | Remove the persona, identify a checked supplied list and retain manual sending and the actual transport note. |
| 16 `dining-receipt` | Callum finds the florist's receipt | [Paperless-ngx](https://hub.ci.computer/store/paperless) | Callum | scan and file your paperwork; it reads every page, tags it and makes it searchable | Hannah at the dining table; wide view of room | room; caption navigation only | Keep | Keep the search and existing scanned-receipt premise. |
| 17 `dining-folder` | March is already on file | [Nextcloud](https://hub.ci.computer/store/nextcloud) | Hannah | your files, calendar and contacts on your own Core, synced to your devices | Hannah at the dining table; medium view of room | room; caption navigation only | Keep | Keep the manual save/find sequence and single-month scope. |
| 18 `dining-quarter` | Hannah writes while Nell colours | [LibreOffice](https://hub.ci.computer/store/libreoffice) | Hannah | the LibreOffice suite in your browser | Hannah at the dining table; wide view of trestle table | trestle table; caption navigation only | Keep | Keep Hannah as the author and sender, with local file storage scoped to this document. |
| 19 `garden-bed` | Nell finds the first strawberry | [Memos](https://hub.ci.computer/store/memos) | Nell | capture quick notes and journal entries in Markdown | Out in the garden; medium view of garden beds | garden beds; caption navigation only | Keep | Keep the garden note and next-year purpose. Correct only the internal QA assurance. |
| 20 `garden-fan` | A morning timer for the fan | [Home Assistant](https://hub.ci.computer/store/home-assistant) | Callum | control and automate your smart home from one place, locally | Out in the garden; wide view of garden beds | garden beds; caption navigation only | Verify | Use a concise compatibility condition and correct the QA note while keeping the existing anchor and schedule. |
| 21 `kids-lookup` | Nell practises for her spelling test | [Kokoro](https://hub.ci.computer/store/kokoro) | Nell | turn text into natural speech on your own Core | Nell and Alfie upstairs; medium view of kids desk | kids desk; caption navigation only | Revise | Have Nell spell after listening and Callum check the list, keeping Kokoro's role to speech. |
| 22 `kids-story` | A chapter for the teddy bear | [Koodo Reader](https://hub.ci.computer/store/koodo-reader) | Nell | read ebooks in your browser; your library lives on your Core | Nell and Alfie upstairs; wide view of house bed | house bed; caption navigation only | Verify | Keep the scene and read-aloud purpose; scope Core storage and verify persistence without changing the path or adding a panel. |
| 23 `kids-lullaby` | Nell picks Alfie's nap song | [Navidrome](https://hub.ci.computer/store/navidrome) | Alfie | stream your own music collection to any device | Nell and Alfie upstairs; close view of crib | crib; caption navigation only | Keep | Keep the explicit adult action, owned-music scope and existing member ID. |
| 24 `outro-street` | First steps in the yellow house | Setup / family context | Family / not attributed | Approved setup or family context | Your turn; wide view of street | street; caption navigation only | Keep | Keep the warm recap and human names. Establish the clip's backup earlier and revise the separate closing invitation. |

## Current script and screenshots at every stop

All screenshots come from the current local build. A “More” before/after pair proves only that the detail panel opens. No home in this batch has a dedicated prop demo. Other screenshots show desktop/mobile caption views, not invented app or furniture interactions.

### 01 · Callum has both arms full

`ftue-delivery` · **Keep**

**Current caption:** Callum carries Alfie on one hip as he comes through the front door. Under his other arm is the new Companion Core.

| Check | Assessment |
| --- | --- |
| Character | Callum bringing the Core home while caring for Alfie fits his established role. |
| App | Product arrival; no app capability is asserted. |
| Scene | Front-door arrival matches the entry view. |
| Issue | No concrete contradiction. Offscreen fictional people are expected. |
| Recommendation | Keep the warm arrival and existing controls. First-run is a phase label and needs no individual member tag. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/whitaker/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/whitaker/01-mobile.jpg>) |

### 02 · Nell reads the guide aloud

`ftue-unbox` · **Keep**

**Current caption:** Inside are the Companion Core, a power cable, a quick-start guide and a recovery USB drive. Nell reads the guide aloud while Hannah lifts out the Core.

| Check | Assessment |
| --- | --- |
| Character | Nell helping with the guide while Hannah lifts the Core is plausible family participation. |
| App | Setup contents are described; there is no software-operation claim. |
| Scene | The living-room Core location supports setup context; loose packaging need not be modeled. |
| Issue | No editorial change identified. |
| Recommendation | Keep the shared setup. Do not remove the named human participation. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/whitaker/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/whitaker/02-mobile.jpg>) |

### 03 · Nell presses the button

`ftue-plug-in` · **Keep**

**Current caption:** Hannah plugs it in and Nell presses the button. The Core wakes and opens its own Wi-Fi network.

| Check | Assessment |
| --- | --- |
| Character | Hannah handles power while Nell presses the button with family support. |
| App | The authored wake sequence fits the setup story. |
| Scene | Core placement and ring emphasis are supported by the scene. |
| Issue | The capture shows the illustration and caption, not a hardware startup test. |
| Recommendation | Keep the copy and interaction values. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/whitaker/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/whitaker/03-mobile.jpg>) |

### 04 · Hannah joins it from her phone

`ftue-join` · **Keep**

**Current caption:** Hannah opens the Wi-Fi settings on her phone and joins the Core's own network. Then she chooses the home network.

| Check | Assessment |
| --- | --- |
| Character | Hannah connecting the household device is clear and age-appropriate. |
| App | Joining the Core network and choosing home Wi-Fi form a coherent sequence. |
| Scene | The phone setup control is part of the tour UI. |
| Issue | No editorial contradiction; UI success does not prove a real network connection. |
| Recommendation | Keep the existing setup wording and phone rows. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/whitaker/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/whitaker/04-mobile.jpg>) |

### 05 · The family picks its first apps

`ftue-pick` · **Keep**

**Current caption:** In the Companion Hub store, Hannah picks Hermes, and the family adds Paperless-ngx and KitchenOwl. Then they walk away.

| Check | Assessment |
| --- | --- |
| Character | The family chooses apps relevant to messages, paperwork and shopping. |
| App | Hermes, Paperless-ngx and KitchenOwl match their later uses; installation's internet requirement is disclosed. |
| Scene | Continues at the Core before the household tour. |
| Issue | No material contradiction. 'Walk away' is a transition, not proof of unattended app operation. |
| Recommendation | Retain the family choice and installation disclosure; preserve the existing apps and controls. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/whitaker/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/whitaker/05-mobile.jpg>) |

### 06 · Biscotti says hello

`ftue-hello` · **Revise**

**Current caption:** Hannah messages the agent she named Biscotti, and Biscotti answers from the Core in the living room.

**Agent dialogue (current source):** Hello, Hannah. I am Biscotti. Where shall we begin?

| Check | Assessment |
| --- | --- |
| Character | Hannah initiating a greeting fits her operational drafting job. |
| App | Hermes chat fits; the transport note and human limits are appropriate. |
| Scene | The Core remains in the living-room setup context. |
| Issue | The title, body and spoken greeting introduce a named digital persona. |
| Recommendation | Use an unnamed agent or Hermes and retain the greeting, human identity, speaker/approval IDs and transport note. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/whitaker/06-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/whitaker/06-mobile.jpg>) |

### 07 · The school run comes first

`living-week` · **Verify**

**Current caption:** Over coffee, Hannah blocks out a morning for the bakery’s books. Baikal syncs the calendar to Callum’s phone. He spots the school run, so she starts at nine.

| Check | Assessment |
| --- | --- |
| Character | Hannah coordinating paid bookkeeping time with Callum and the school run fits both parents. |
| App | Baikal can serve calendars to configured clients; household sharing and phone setup remain unverified. |
| Scene | The inspected sofa view supports the coffee/planning setting without promising a visible calendar demo. |
| Issue | Phone sync is presented as established configuration. |
| Recommendation | Keep the school-run check and scope the shared-calendar connection concisely. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/whitaker/07-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/whitaker/07-mobile.jpg>) |

### 08 · Alfie's first steps

`living-photos` · **Revise**

**Current caption:** Alfie takes his first steps towards the loveseat. Callum films them. He chose Immich over Google Photos to back up family videos on his Core.

| Check | Assessment |
| --- | --- |
| Character | Callum filming Alfie's first steps is a concrete, affectionate family purpose. |
| App | Immich supports family video upload and backup. |
| Scene | The loveseat exists and is visible; a rendered walking baby is not required. |
| Issue | The clip's move from phone capture to the Core is implicit before the outro payoff. |
| Recommendation | Add a short backup/upload action for this clip, retaining the moment and existing comparison. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/whitaker/08-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/whitaker/08-mobile.jpg>) |

### 09 · One month of bank statements

`living-pdf` · **Keep**

**Current caption:** Beside Alfie's crib, Hannah opens a year's bank statements in Stirling-PDF. She splits them into monthly files so she can send just the month requested.

| Check | Assessment |
| --- | --- |
| Character | A bookkeeper selecting only the requested month has a clear work purpose. |
| App | Splitting a PDF into monthly files fits Stirling-PDF and the task-specific Acrobat comparison. |
| Scene | The living-room crib exists; Hannah can use a device beside it without a separate office prop. |
| Issue | No contradiction or automatic downstream integration is asserted. |
| Recommendation | Keep the manual split and limited-send motivation. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/whitaker/09-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/whitaker/09-mobile.jpg>) |

### 10 · Nell calls out bananas

`kitchen-list` · **Revise**

**Current caption:** At the breakfast bar, Nell calls out for bananas, and Callum adds them. Everyone at home adds to the same KitchenOwl list, kept on the Core.

| Check | Assessment |
| --- | --- |
| Character | Nell dictating bananas while Callum adds them is age-appropriate. |
| App | A shared shopping list fits KitchenOwl. |
| Scene | The breakfast bar is present in the kitchen view. |
| Issue | The named Nell/Callum exchange is sound; the generic second sentence is redundant and less precise. |
| Recommendation | Keep the named exchange and tighten the second sentence around the shared list on the Core; no new household access rule is needed. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/whitaker/10-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/whitaker/10-mobile.jpg>) |

### 11 · Hannah checks the card fees

`kitchen-vault` · **Revise**

**Current caption:** The bakery's deposit looks a few pounds short. Hannah fetches her password from VaultWarden on the Core and opens the card statement. The fees explain it.

| Check | Assessment |
| --- | --- |
| Character | Hannah checking a client's statement fits her bookkeeping work. |
| App | VaultWarden retrieves a credential; Hannah separately reads the statement and understands the fees. |
| Scene | The counter supports an ordinary offscreen device task. |
| Issue | The monetary phrase introduces an unnecessary pounds-based locale. The app/task separation itself is sound. |
| Recommendation | Use 'a small shortfall'; retain the human statement check and password-only role. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/whitaker/11-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/whitaker/11-mobile.jpg>) |

### 12 · Sunday lunch with Callum's parents

`kitchen-lunch` · **Revise**

**Current caption:** While the pasta water heats, Callum tells Mallow about Sunday lunch. Mallow drafts an invitation to his parents. Callum checks it and sends it himself.

**Agent dialogue (current source):** Here is the invitation. Please read it before you send it.

| Check | Assessment |
| --- | --- |
| Character | Callum inviting his parents while preparing food fits family life and his drafting job. |
| App | An invitation draft with manual review/send fits Hermes. |
| Scene | The range and pot support the pasta-water context. |
| Issue | Named digital persona; the standalone cut lacks the tour's existing chat-transport note. |
| Recommendation | Remove the persona, keep Callum checking and sending, and carry the concise chat-service note. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/whitaker/12-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/whitaker/12-mobile.jpg>) |

### 13 · Carrots for Alfie

`kitchen-meals` · **Keep**

**Current caption:** By the fridge, Callum adds mashed carrots to Alfie’s page in the family cookbook in BookStack. He puts carrots on the KitchenOwl list.

| Check | Assessment |
| --- | --- |
| Character | Callum maintaining Alfie's food notes while shopping is a practical care task. |
| App | BookStack's pages can hold a family cookbook; Callum separately adds carrots to KitchenOwl. |
| Scene | The refrigerator context matches the kitchen stop. |
| Issue | No automatic integration or medical/feeding advice is claimed. Confluence is a wiki-task comparison. |
| Recommendation | Keep both separate manual actions. KitchenOwl is already declared with this beat and named in its body. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/whitaker/13-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/whitaker/13-mobile.jpg>) |

### 14 · Hannah bills the bakery

`dining-invoice` · **Keep**

**Current caption:** Hannah has finished balancing the bakery's books. At the trestle table, she prepares her invoice in Akaunting on the Core.

| Check | Assessment |
| --- | --- |
| Character | Hannah bills for her own completed bookkeeping work. |
| App | Preparing a manual service invoice fits Akaunting's small-business target and basic invoice flow. |
| Scene | The trestle table exists and fits the established dining-table workspace. |
| Issue | No bank feed, tax judgment, paid module or automatic billing integration is promised. |
| Recommendation | Keep the invoice task and scoped QuickBooks comparison. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/whitaker/14-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/whitaker/14-mobile.jpg>) |

### 15 · Biscotti drafts three reminders

`dining-reminder` · **Revise**

**Current caption:** Hannah’s n8n workflow lists three overdue invoices. She gives Biscotti the amounts, checks each draft against the list and sends the reminders herself.

**Agent dialogue (current source):** The reminders are drafted. Please check each amount, then send them.

| Check | Assessment |
| --- | --- |
| Character | Hannah checks amounts and sends client reminders herself, fitting her professional responsibility. |
| App | n8n can process supplied invoice data and Hermes can draft; input/workflow configuration remains Verify. |
| Scene | The table view supports work context but contains no demonstrated invoice list or automation. |
| Issue | A named agent remains, and the workflow's input is unspecified. |
| Recommendation | Remove the persona, identify a checked supplied list and retain manual sending and the actual transport note. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/whitaker/15-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/whitaker/15-mobile.jpg>) |

### 16 · Callum finds the florist's receipt

`dining-receipt` · **Keep**

**Current caption:** Hannah needs the receipt Callum scanned on Tuesday. He searches Paperless-ngx for the florist's name and finds the scan on the Core.

| Check | Assessment |
| --- | --- |
| Character | Callum helping Hannah find a previously scanned receipt is ordinary cooperation. |
| App | Finding an archived receipt fits Paperless-ngx; the Evernote comparison stays local to document retrieval. |
| Scene | The dining-room setting is appropriate; a modeled receipt is unnecessary. |
| Issue | The florist receipt can be a separate example; no new client biography or integration is needed. |
| Recommendation | Keep the search and existing scanned-receipt premise. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/whitaker/16-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/whitaker/16-mobile.jpg>) |

### 17 · March is already on file

`dining-folder` · **Keep**

**Current caption:** A client asks for the March statement again. Hannah finds it in the Nextcloud folder where she saved each month separately.

| Check | Assessment |
| --- | --- |
| Character | Hannah responding to a repeat client request fits her work. |
| App | Nextcloud holds the separately saved monthly file; Google Drive is the existing file-storage comparison. |
| Scene | The shared work table remains coherent. |
| Issue | The scene does not claim an automatic connection to the earlier PDF app. |
| Recommendation | Keep the manual save/find sequence and single-month scope. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/whitaker/17-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/whitaker/17-mobile.jpg>) |

### 18 · Hannah writes while Nell colours

`dining-quarter` · **Keep**

**Current caption:** Nell colours at the trestle table while Hannah writes a client's quarterly summary in LibreOffice. The draft is a file on the Core until Hannah sends it.

| Check | Assessment |
| --- | --- |
| Character | Hannah writes a client summary while Nell colours nearby; neither is reduced to a stereotype. |
| App | Writing a document fits LibreOffice. The comparison does not promise complete hosted Microsoft Office parity. |
| Scene | The trestle table supports shared household activity; loose colouring materials and people can be offscreen. |
| Issue | No editorial contradiction identified. |
| Recommendation | Keep Hannah as the author and sender, with local file storage scoped to this document. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/whitaker/18-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/whitaker/18-mobile.jpg>) |

### 19 · Nell finds the first strawberry

`garden-bed` · **Keep**

**Current caption:** On Saturday, Nell finds the first strawberry in the raised bed. Callum takes a picture. Nell writes the date in Memos so they can compare next year.

| Check | Assessment |
| --- | --- |
| Character | Nell recording a date with Callum's photo is a plausible seven-year-old observation project. |
| App | A dated note with a photo fits Memos. |
| Scene | Raised beds are visible. Generic plant geometry neither proves nor contradicts a narrated strawberry. |
| Issue | The public task is sound; the separate author note overstates what QA imagery establishes. |
| Recommendation | Keep the garden note and next-year purpose. Correct only the internal QA assurance. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/whitaker/19-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/whitaker/19-mobile.jpg>) |

### 20 · A morning timer for the fan

`garden-fan` · **Verify**

**Current caption:** The greenhouse beside the beds gets warm in the morning. Callum sets Home Assistant on the Core to start the fan at ten. The app needs no cloud account.

| Check | Assessment |
| --- | --- |
| Character | Callum scheduling greenhouse ventilation is a practical household task. |
| App | Timed control is supported with a compatible integrated fan; device and cloud path remain unverified. |
| Scene | Full desktop frame 20 shows the greenhouse beside the beds. No fan actuation or device demo is shown. |
| Issue | Configured hardware and the local-control boundary need verification; internal QA wording is too broad. |
| Recommendation | Use a concise compatibility condition and correct the QA note while keeping the existing anchor and schedule. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/whitaker/20-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/whitaker/20-mobile.jpg>) |

### 21 · Nell practises for her spelling test

`kids-lookup` · **Revise**

**Current caption:** At Nell's desk, Callum types Friday's spelling words into Kokoro. Nell listens as the Core reads each word aloud, then says it back.

| Check | Assessment |
| --- | --- |
| Character | Callum supplies the words and Nell listens; adult help fits her age. |
| App | Kokoro reads supplied text aloud. A parent must check spelling. |
| Scene | Full desktop frame 21 shows the desk and lamp; an offscreen input device is sufficient context. |
| Issue | Repeating a word does not clearly deliver the promised spelling-practice outcome. |
| Recommendation | Have Nell spell after listening and Callum check the list, keeping Kokoro's role to speech. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/whitaker/21-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/whitaker/21-mobile.jpg>) |

### 22 · A chapter for the teddy bear

`kids-story` · **Verify**

**Current caption:** From her desk, Nell reads a chapter aloud to her teddy bear. Koodo Reader keeps the family library on the Core and saves her place.

| Check | Assessment |
| --- | --- |
| Character | Nell reading aloud to her teddy is age-appropriate and affectionate. |
| App | Reading and saving a place fit Koodo Reader; Core-side library/progress persistence depends on configured storage. |
| Scene | Desktop/mobile frame 22 shows the house bed and teddy; the desk exists in the same bedroom. Offscreen reading from the desk is plausible. |
| Issue | The storage assertion needs configuration proof. The bed anchor is not a confirmed desk-location contradiction. |
| Recommendation | Keep the scene and read-aloud purpose; scope Core storage and verify persistence without changing the path or adding a panel. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/whitaker/22-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/whitaker/22-mobile.jpg>) |

### 23 · Nell picks Alfie's nap song

`kids-lullaby` · **Keep**

**Current caption:** Before Alfie's nap, Nell picks a song and Callum plays it beside the crib. Navidrome sends the family's own music from the Core to Callum's phone.

| Check | Assessment |
| --- | --- |
| Character | Callum operates playback, Nell chooses a song and Alfie listens. The baby is not assigned app control. |
| App | Navidrome streams the family's owned music; it does not supply Spotify's catalogue. |
| Scene | The nursery crib matches the nap setting. |
| Issue | The stable Alfie member tag represents the beneficiary; the body already identifies the adult operator. |
| Recommendation | Keep the explicit adult action, owned-music scope and existing member ID. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/whitaker/23-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/whitaker/23-mobile.jpg>) |

### 24 · First steps in the yellow house

`outro-street` · **Keep**

**Current caption:** Hannah's invoices and Nell's books share a Companion Core with the family film of Alfie's first steps.

| Check | Assessment |
| --- | --- |
| Character | Hannah's invoices, Nell's books and Alfie's first-steps film bring the family threads together. |
| App | A household recap, with storage qualifications addressed in the earlier app scenes. |
| Scene | The street view closes the yellow-house tour coherently. |
| Issue | No actor-attribution issue applies to the outro. The separate closing-card invitation has a CTA mismatch. |
| Recommendation | Keep the warm recap and human names. Establish the clip's backup earlier and revise the separate closing invitation. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/whitaker/24-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/screenshots/whitaker/24-mobile.jpg>) |

## Closing review

**Current closing:** Your invoices, photos, shopping lists and family books can sit on a Companion Core at home. Browse the Companion Hub store and pick your first apps.

**Revise:** The invitation says to browse the Companion Hub store and choose apps, while the actual CTA is See Companion Core at https://ci.computer/core. The household recap is otherwise appropriate.

**Recommendation:** Invite exploration of Companion Core using the existing household purposes. Preserve the button label and URL; do not type the engine-added signoff or introduce blanket privacy, migration or savings claims.

## Ten derived scene-video scripts

These are current plans cut from the tour. They are not ten newly rendered, independently voiced UnCloud episodes. Their issues generally inherit the source-stop issues. A short intentional excerpt is distinguished from a contradiction.

### 01 · Alfie's first steps

`whitaker-scene-01-living-photos` · 16.67 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-photos | Alfie takes his first steps towards the loveseat. Callum films them. He chose Immich over Google Photos to back up family videos on his Core. | Immich, alternative to Google Photos | — |

**Issue:** The exact part preserves the first-steps caption but leaves this clip's backup implicit. Immich/Google Photos chips and Core destination fit the task.

**Recommendation:** Carry the short upload/backup action from the source. Retain the hook, comparison and existing fiction/stylised-art disclosures.

### 02 · Nell calls out bananas

`whitaker-scene-02-kitchen-list` · 17.07 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kitchen-list | At the breakfast bar, Nell calls out for bananas, and Callum adds them. Everyone at home adds to the same KitchenOwl list, kept on the Core. | KitchenOwl | — |

**Issue:** The named shopping exchange is sound. The repeated everyone-at-home sentence is optional copy polish, not demonstrated infant app use. The existing download destination is coherent.

**Recommendation:** Carry the succinct Nell/Callum exchange and shared-list benefit into the derived caption, preserving its controls and end card.

### 03 · Hannah bills the bakery

`whitaker-scene-03-dining-invoice` · 15.00 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| dining-invoice | Hannah has finished balancing the bakery's books. At the trestle table, she prepares her invoice in Akaunting on the Core. | Akaunting, alternative to QuickBooks | — |

**Issue:** Hannah prepares her own service invoice. The hook, Akaunting/QuickBooks chips and Core CTA fit; no paid or automatic feature is promised.

**Recommendation:** Keep the complete caption and existing ownership/fiction disclosures. Treat this as a derived script.

### 04 · Nell practises for her spelling test

`whitaker-scene-04-kids-lookup` · 15.87 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kids-lookup | At Nell's desk, Callum types Friday's spelling words into Kokoro. Nell listens as the Core reads each word aloud, then says it back. | Kokoro | — |

**Issue:** The spelling-test hook is stronger than the repeated-word payoff. Kokoro's TTS role is otherwise correctly assigned.

**Recommendation:** Carry Nell spelling and Callum checking into the source-derived part, without implying automatic assessment.

### 05 · The school run comes first

`whitaker-scene-05-living-week` · 17.87 s · **Verify**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-week | Over coffee, Hannah blocks out a morning for the bakery’s books. Baikal syncs the calendar to Callum’s phone. He spots the school run, so she starts at nine. | Baikal, alternative to Google Calendar | — |

**Issue:** The cut repeats an established phone-sync claim without household client/sharing evidence. Its calendar comparison and Core CTA fit the purpose.

**Recommendation:** Carry a concise connected-calendar qualification or scoped action; verify configuration separately.

### 06 · One month of bank statements

`whitaker-scene-06-living-pdf` · 16.67 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-pdf | Beside Alfie's crib, Hannah opens a year's bank statements in Stirling-PDF. She splits them into monthly files so she can send just the month requested. | Stirling-PDF, alternative to Adobe Acrobat | — |

**Issue:** The full caption makes a clear manual monthly-PDF split. Stirling-PDF/Acrobat chips, download CTA and disclosures fit.

**Recommendation:** Keep the requested-month motivation and avoid adding automatic filing or sending.

### 07 · Hannah checks the card fees

`whitaker-scene-07-kitchen-vault` · 17.07 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kitchen-vault | The bakery's deposit looks a few pounds short. Hannah fetches her password from VaultWarden on the Core and opens the card statement. The fees explain it. | VaultWarden, alternative to LastPass | — |

**Issue:** The password lookup and human statement check are sound; 'a few pounds short' introduces unnecessary locale specificity.

**Recommendation:** Use 'a small shortfall' in the source-derived part. Keep VaultWarden's role limited to credentials and preserve the existing comparison.

### 08 · Sunday lunch with Callum's parents

`whitaker-scene-08-kitchen-lunch` · 16.67 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kitchen-lunch | While the pasta water heats, Callum tells Mallow about Sunday lunch. Mallow drafts an invitation to his parents. Callum checks it and sends it himself. | Hermes | — |

**Issue:** The exact part names a digital persona and has note:null. The Hermes attribution footer does not carry the greeting's chat-service transport disclosure.

**Recommendation:** Carry the unnamed-agent/Hermes wording and concise transport note from the source, retaining Callum's manual approval and send.

### 09 · Carrots for Alfie

`whitaker-scene-09-kitchen-meals` · 15.87 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kitchen-meals | By the fridge, Callum adds mashed carrots to Alfie’s page in the family cookbook in BookStack. He puts carrots on the KitchenOwl list. | BookStack, alternative to Confluence | — |

**Issue:** BookStack and KitchenOwl have distinct manual jobs. The authored chips show BookStack/Confluence while the body clearly identifies the declared secondary app.

**Recommendation:** Keep the caption and existing chips; no added app, integration or third comparison chip is needed.

### 10 · Biscotti drafts three reminders

`whitaker-scene-10-dining-reminder` · 15.87 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| dining-reminder | Hannah’s n8n workflow lists three overdue invoices. She gives Biscotti the amounts, checks each draft against the list and sends the reminders herself. | n8n, alternative to Zapier | Messages pass through the chat service you choose. |

**Issue:** The hook and part retain a digital persona, and invoice input configuration remains Verify. The actual per-part chat-service note is present and must not be described as missing.

**Recommendation:** Carry the supplied-list/Hermes wording and human checks from source. Preserve the existing note, n8n/Zapier chips and runtime/ownership disclosures.

## Character ads

### Hannah · whitaker-hannah

**Current hook:** Hannah bills the bakery

**Current captions:** Hannah has finished balancing the bakery's books. At the trestle table, she prepares her invoice in Akaunting on the Core.

**Keep:** The current cut selects dining-invoice and identifies Hannah billing the bakery. It fits her occupation, the trestle-table setting and Akaunting's manual invoicing feature.

**Recommendation:** Keep the caption, task-scoped QuickBooks comparison, disclosures and See Companion Core destination. 'Ready' in the manifest is not operational approval.

### Callum · whitaker-callum

**Current hook:** Alfie's first steps

**Current captions:** Alfie takes his first steps towards the loveseat. Callum films them. He chose Immich over Google Photos to back up family videos on his Core.

**Revise:** The current cut selects living-photos and inherits the implicit capture-to-backup step.

**Recommendation:** Carry the explicit clip backup from the source while retaining Callum's caring role, Immich comparison and Core CTA.

### Nell · whitaker-nell

**Current hook:** Nell practises for her spelling test

**Current captions:** At Nell's desk, Callum types Friday's spelling words into Kokoro. Nell listens as the Core reads each word aloud, then says it back.

**Revise:** The current cut selects kids-lookup and inherits the spelling-versus-repetition gap. Callum's assistance is already explicit.

**Recommendation:** Carry Nell spelling and Callum checking into the caption. Keep Kokoro as a read-aloud tool and preserve the child-focused scene.

## Short-film selection

**Revise:** The eight selected beats are ftue-delivery, ftue-plug-in, ftue-hello, living-photos, kitchen-list, dining-invoice, kids-lookup and outro-street. They give a coherent arrival-to-family-life arc but inherit the named greeting, implicit clip backup, generic shopping-list wording and weak spelling payoff. The bake estimates 85.058 seconds and has voiceSha:null.

**Recommendation:** Keep the existing eight film flags, order and spatial path. Carry the relevant source-copy changes, retain the warm setup/outro and fiction disclosures, and let the parent refresh timing. Treat the result as a selected script plan pending audiovisual review, not an existing voiced master.

| Selected stop | Current caption |
| --- | --- |
| ftue-delivery | Callum carries Alfie on one hip as he comes through the front door. Under his other arm is the new Companion Core. |
| ftue-plug-in | Hannah plugs it in and Nell presses the button. The Core wakes and opens its own Wi-Fi network. |
| ftue-hello | Hannah messages the agent she named Biscotti, and Biscotti answers from the Core in the living room. |
| living-photos | Alfie takes his first steps towards the loveseat. Callum films them. He chose Immich over Google Photos to back up family videos on his Core. |
| kitchen-list | At the breakfast bar, Nell calls out for bananas, and Callum adds them. Everyone at home adds to the same KitchenOwl list, kept on the Core. |
| dining-invoice | Hannah has finished balancing the bakery's books. At the trestle table, she prepares her invoice in Akaunting on the Core. |
| kids-lookup | At Nell's desk, Callum types Friday's spelling words into Kokoro. Nell listens as the Core reads each word aloud, then says it back. |
| outro-street | Hannah's invoices and Nell's books share a Companion Core with the family film of Alfie's first steps. |

## Recommended next update

- Make a later copy-only source pass for whitaker-01 through whitaker-12. Preserve cast identities/ages/roles, app/service mappings, all IDs, anchors, camera/emphasis values, controls, film selection and CTA.
- Remove companion identities/traits while retaining bounded drafting jobs and every human approval/send step. Preserve existing disclosure notes and carry the chat-service note into the standalone invitation context.
- Keep uncertain calendar, invoice-input, fan and Koodo storage configuration under Verify; scope public wording through short notes or conditional tasks rather than server tutorials or new detail panels.
- Tighten the clip-backup bridge, list participants, spelling payoff, currency wording, closing invitation and internal QA provenance note.
- After source approval, let the parent regenerate the ten derived plans, three character ads and film timing. No capture, scene, app or interaction change is recommended.

## Product evidence

- [Baikal official overview](https://sabre.io/baikal/): Baikal is a CalDAV/CardDAV server used through compatible clients. This supports family calendar access; it does not establish the household's client accounts, sharing permissions or phone configuration.

- [Immich mobile backup documentation](https://docs.immich.app/features/mobile-backup/): Photo/video backup uses enabled backup and selected albums, with platform and background-operation requirements. It supports the first-steps clip task, but does not establish that this fictional clip was uploaded.

- [Akaunting: creating an invoice](https://akaunting.com/hc/docs/invoices-and-estimates/creating-an-invoice/): The documented manual flow selects a customer, adds services/products and saves an invoice. This supports Hannah billing for her work; it does not establish bank feeds, paid modules or an n8n connection.

- [n8n: Read/Write Files from Disk](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.readwritefile): File access depends on deployment permissions and paths. Docker paths belong to the container, with host files requiring mounts. This establishes an input boundary, not a preconfigured overdue-invoice workflow.

- [Home Assistant fan integration](https://www.home-assistant.io/integrations/fan/): Fan entities supplied by device integrations support control and timed automation. Available actions depend on the device. This does not identify a connected greenhouse fan or establish that its integration is cloud-free.

- [Kokoro FastAPI upstream project](https://github.com/remsky/Kokoro-FastAPI): The project provides text-to-speech and an optional web interface. It supports reading supplied spelling words aloud, not automatic spelling assessment. Current upstream features do not certify the older packaged image.

- [Koodo Reader: Docker deployment](https://koodoreader.com/en/document/deploy-docker): The web version defaults to browser storage; server data sources require enabled services, credentials, origins and client selection. This supports configured Core storage, not an unconditional claim that installing the reader puts every book or bookmark there.

## Limits

- Read-only audit: production source, bake, house/plan, app catalogue/media, exact Batch 04 script snapshot, all three current character cuts and selected sibling package configurations were reviewed. The only audit write is this JSON.
- Inspected both /home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/contact-sheets/whitaker-desktop.jpg and whitaker-mobile.jpg, plus full frames 07-desktop, 15-desktop, 20-desktop, 21-desktop, 22-desktop and 22-mobile in screenshots/whitaker/.
- screenshots/whitaker/frames.json records all 24 stops in both viewports: 48 shown cards, no horizontal overflow, recorded overlap 0, no demo pins and no More panels. These measurements and image observations support caption/room review only; Keep does not certify geometry, release readiness or real app operation.
- The new home has no dedicated prop/app demo. Caption navigation and any UI expansion are not app or device control. No missing human figure, phone, paper or other ordinary offscreen action was treated as a scene defect.
- The house and plan support the greenhouse, raised beds, desk and bed/teddy context. The fan's compatibility and actuation are unverified. The desk is in the same bedroom as the bed target, so the reading scene is not a confirmed prop-location contradiction.
- The ten reviewed variants are derived script plans with their actual hooks, part text, notes, chips and ends. The snapshot's per-part qualifications were inspected directly; scene 10 has its transport note and scene 08 does not.
- reference/story/family-audit-batch-04-2026-12-18/existing-media.json is empty. No independent voiced 18-second UnCloud masters, household recordings or new app demonstrations were established. Baked durations are estimates and voiceSha is null.
- Approved app-media imagery includes welcome/start screens rather than these household workflows; rejected or absent approved imagery does not mean the underlying app cannot perform the task. No blanket independent testing claim is made.
- Selected Hub package reads establish packaging possibilities, not installed household state. Baikal's catalogue version differs from the inspected sibling image, and Kokoro's catalogue version differs from its inspected image; installed-version and device questions remain Verify.
- No live apps, calendars, workflows, accounts, licences, private documents, fan hardware or storage routes were configured or tested. Current primary documentation supports bounded capabilities and does not establish the household's deployment.
- No authored profile bios, day outline or detail panels are present to expand. Member work/archetypes, companion jobs/limits, chapter sequence, all dialogue and author notes were reviewed without inventing biography or interactions.
- Household-doer checks were limited to room beats. First-run/outro may name participating humans without member attribution. Alfie's music beat already makes Callum the operator.
- Currency-neutral wording follows the supplied American-family editorial brief; no nationality, culture or location was inferred from names or the fictional address.

[Desktop contact sheet](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/contact-sheets/whitaker-desktop.jpg>) · [Mobile contact sheet](</home/liam/Desktop/Featured family script review/Archive/Batch 04 before copy update/contact-sheets/whitaker-mobile.jpg>)
