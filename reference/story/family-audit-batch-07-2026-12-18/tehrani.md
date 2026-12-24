> Historical audit: recommendations are implemented in the [current tehrani script](../family-copy-update-batch-07-2026-12-18/tehrani.md). Screenshots below are preserved from the pre-update packet; current Desktop files contain fresh captures.

# Tehrani · City One-Bedroom · critical script review

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Review and recommendations only. Current source copy is quoted below. Apps, scenes, interactions and production scripts have not been rewritten in this audit.

Reviewed all 29 authored stops, all 23 detail records (before, after, every step and fact), both profiles/jobs/limits, home/day copy, capabilities, dialogue, notes and closing. Also reviewed the ten exact derived scripts, both character ads and eight-part film selection. The shop/reporting tasks fit Nasrin and Saeed, and the flat/desk/shelf/sofa/balcony/laundry/street settings are supported. Main revisions concern personal agent identities, stale annotations and the Core CTA. Specific vault access, backup paths, editor-file persistence, email-to-table flow and reminder/calendar setup remain Verify questions, not established app failures.

## Reference facts and current copy

| Detail | Reference |
| --- | --- |
| Home | City One-Bedroom |
| Family / source variant | Tehrani · tehrani |
| Estimated construction comparison | $100,000; approximately 58 m² / 620 sq ft of modeled indoor rooms. Historical 2024 benchmark, not a current valuation or fixed story fact. [Method](cost-reference.json). |
| Current headline | A stationery shop below, a reporter's desk above, one Companion Core. |
| Current family introduction | Nasrin runs the stationery shop on the ground floor of their building. Saeed reports for a living from the Desk Nook upstairs, where the Companion Core sits on his desk. One Core serves them both. |
| Source | [content/families/tehrani.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/tehrani.json) |
| Camera lock | [content/families/tehrani.bake.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/tehrani.bake.json) |
| Tour on published site | [Published scene](https://homes.ci.computer/room-creator?mode=view&house=city-one-bed&family=tehrani) · may differ from the captured local build. |

Home, cast, roles, existing apps and scene elements are retained for any later copy pass. Headlines and captions are current editorial copy, not immutable facts. Construction estimates must not be used to infer family income or a real location.

## People and established interests

| Person | Age / role | Work | Authored profile or interests |
| --- | --- | --- | --- |
| Nasrin | 41 / partner | runs a stationery shop in the building | Nasrin runs the stationery shop below the flat and does the shop's books on the sofa. Her invoices, stock and customer list sit on the Core, and Sumac drafts the invoices she approves. |
| Saeed | 37 / partner | freelance reporter | Saeed reports from the Desk Nook, where the Core sits on his desk. His notes, saved pages and records are plain files there, and Barberry lists the claims he still has to check. |

Agent/device names and personalities in the quoted source are legacy copy to review. Recommendations use the agent, the local model, Companion Core or the software product name. Actual people retain their names.

## What works

- Nasrin's school orders, customer follow-ups and lettering event fit her stationery business. Saeed's notes, grant archive, time reports, diagrams and print edit fit a freelance reporter without adding a cultural biography.
- The grant-story thread is coherent: saved notice, source checks, committee diagram and shorter print draft serve distinct reporting tasks. Saeed retains responsibility for checking each claim and the original wording.
- Nasrin supplies invoice items/amounts and reviews the draft. Activepieces output is checked and corrected. Baserow stock rows and Twenty customer records have clear human maintenance.
- The public-access Umami/Hi.Events notes, outside-mail-provider Listmonk note, Wallos logo-fetch note and Hermes chat-service notes already exist. The exact scene plans carry relevant per-part notes; they are not presumed lost by the renderer.
- HomeHub can hold dinner/delivery notes beside a shared shopping list; no calendar sync or automatic ingredient transfer is claimed. Endurain explicitly receives a GPX upload with optional syncing off, avoiding a health or automatic-recording promise.
- Both main contact sheets and selected expanded views support the writing desk, ladder shelf, sofa, washer/dryer, balcony table/chairs and building entrance. Offscreen people, personal devices and the small backup disk do not require new prop demos.
- Before sections generally describe this couple's former workflow, not a claim that the compared services lack sharing, recurrence or versioning. Existing comparisons can remain task-specific.

## Findings and recommendations

### tehrani-01 · P1 · Companion records/profiles; ftue-hello; nook-vault; living-invoice; detail naming steps; author notes; cuts 01/02, ads and film

Two personal agent names/personality arrays remain throughout visible and hidden copy, including self-naming dialogue, profile bios, captions, More text and steps. The first greeting detail even instructs giving the agent a name. Generic Agent badges do not remove these identities.

**Recommendation:** Remove companion name/personality fields and all personal identity/trait references. Use the agent or an already permitted software name, retaining human names, runtime/voice/memory, functional IDs and bounded jobs. Replace the naming step with choosing the messaging connection. Keep supplied notes/order lists and human checks; make Nasrin's approval/save action clearer than 'before it stands' without inventing automatic invoice sending.

**Evidence:** [content/families/tehrani.json:95](</home/liam/devel/ci/CI-Virtual-Home/content/families/tehrani.json:95>); [content/families/tehrani.json:98](</home/liam/devel/ci/CI-Virtual-Home/content/families/tehrani.json:98>); [content/families/tehrani.json:108](</home/liam/devel/ci/CI-Virtual-Home/content/families/tehrani.json:108>); [content/families/tehrani.json:120](</home/liam/devel/ci/CI-Virtual-Home/content/families/tehrani.json:120>); [content/families/tehrani.json:123](</home/liam/devel/ci/CI-Virtual-Home/content/families/tehrani.json:123>); [content/families/tehrani.json:133](</home/liam/devel/ci/CI-Virtual-Home/content/families/tehrani.json:133>); [content/families/tehrani.json:312](</home/liam/devel/ci/CI-Virtual-Home/content/families/tehrani.json:312>); [content/families/tehrani.json:441](</home/liam/devel/ci/CI-Virtual-Home/content/families/tehrani.json:441>); [content/families/tehrani.json:671](</home/liam/devel/ci/CI-Virtual-Home/content/families/tehrani.json:671>); [content/families/tehrani.json:1385](</home/liam/devel/ci/CI-Virtual-Home/content/families/tehrani.json:1385>); [reference/story/family-audit-batch-07-2026-12-18/script-snapshot.json:2101](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-07-2026-12-18/script-snapshot.json:2101>); [reference/story/family-audit-batch-07-2026-12-18/script-snapshot.json:2132](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-07-2026-12-18/script-snapshot.json:2132>)

### tehrani-02 · P2 · nook-vault caption/More/steps; Saeed's profile/job; cut 01, Saeed ad and film

Obsidian's browser editor and Markdown vault are supported. Agent access to that vault is separate: the catalog entry needs the Local REST API plugin and configured MCP host/key. The author note says it acts through MCP, but neither that note nor the capture proves the connection. Texting only a story name does not establish what material is available.

**Recommendation:** Briefly establish an already connected chosen vault, or have Saeed supply the selected story text. Retain the bounded list of claims lacking citations and Saeed checking them against his file; do not turn it into autonomous factual verification. Scope connection setup in a short note/detail, preserve the chat-service disclosure and do not add an app ID or imply automatic Evernote conversion.

**Evidence:** [content/families/tehrani.json:133](</home/liam/devel/ci/CI-Virtual-Home/content/families/tehrani.json:133>); [content/families/tehrani.json:441](</home/liam/devel/ci/CI-Virtual-Home/content/families/tehrani.json:441>); [content/families/tehrani.json:483](</home/liam/devel/ci/CI-Virtual-Home/content/families/tehrani.json:483>); [../CI-Marketplace/apps/obsidian-mcp/config.json:28](</home/liam/devel/ci/CI-Marketplace/apps/obsidian-mcp/config.json:28>); [../CI-Marketplace/apps/obsidian-mcp/config.json:78](</home/liam/devel/ci/CI-Marketplace/apps/obsidian-mcp/config.json:78>); [../CI-Marketplace/apps/obsidian/metadata/description.md:18](</home/liam/devel/ci/CI-Marketplace/apps/obsidian/metadata/description.md:18>); [/home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/frames.json:675](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/frames.json:675>)

### tehrani-03 · P2 · nook-backup caption, More after, steps and capability/fact

The intended Friday local-disk backup is supported, but the package mounts only Duplicati's own settings and ships no backup job/destination. It does not automatically expose Invoice Ninja data, the notes vault or a shelf disk. Invoices stored in another app also need suitable exported files or an established backup path; a settings-encryption key is not proof of this backup job.

**Recommendation:** Keep the local-disk purpose and schedule. Describe chosen invoice exports/notes in folders already accessible to Duplicati, and the connected destination, with a concise setup qualification. Preserve configured backup encryption without implying all app databases are automatically protected or that a local copy has all the properties of the former service. No new hardware/storage service or configuration work is requested.

**Evidence:** [content/families/tehrani.json:395](</home/liam/devel/ci/CI-Virtual-Home/content/families/tehrani.json:395>); [../CI-Marketplace/apps/duplicati/docker-compose.json:13](</home/liam/devel/ci/CI-Marketplace/apps/duplicati/docker-compose.json:13>); [../CI-Marketplace/apps/duplicati/metadata/description.md:28](</home/liam/devel/ci/CI-Marketplace/apps/duplicati/metadata/description.md:28>); [../CI-Marketplace/apps/duplicati/metadata/description.md:32](</home/liam/devel/ci/CI-Marketplace/apps/duplicati/metadata/description.md:32>); [../CI-Marketplace/apps/duplicati/metadata/description.md:51](</home/liam/devel/ci/CI-Marketplace/apps/duplicati/metadata/description.md:51>); [content/houses/city-one-bed.json:1512](</home/liam/devel/ci/CI-Virtual-Home/content/houses/city-one-bed.json:1512>); [/home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/frames.json:584](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/frames.json:584>)

### tehrani-04 · P2 · nook-board detail.after; balcony-stamp caption/after/save step

draw.io's More text specifically places the saved diagram beside reporting notes on the Core, but this package serves a stateless editor with no server storage. Inkscape is browser-delivered through KasmVNC, but its inspected compose file declares no persistent volume. Neither proves the chosen durable save location. The editors and depicted tasks remain valid.

**Recommendation:** Make the human save/export to a chosen persistent location explicit, or omit the unverified Core file-location promise. Keep the diagram's comparison with the minutes and Nasrin's vector redraw; do not add a storage app or infer an editor failure. The draw.io caption/derived excerpt can continue to describe using the Core-hosted editor without importing the More-only storage claim.

**Evidence:** [content/families/tehrani.json:577](</home/liam/devel/ci/CI-Virtual-Home/content/families/tehrani.json:577>); [content/families/tehrani.json:608](</home/liam/devel/ci/CI-Virtual-Home/content/families/tehrani.json:608>); [content/families/tehrani.json:1005](</home/liam/devel/ci/CI-Virtual-Home/content/families/tehrani.json:1005>); [content/families/tehrani.json:1041](</home/liam/devel/ci/CI-Virtual-Home/content/families/tehrani.json:1041>); [../CI-Marketplace/apps/drawio/docker-compose.json:6](</home/liam/devel/ci/CI-Marketplace/apps/drawio/docker-compose.json:6>); [../CI-Marketplace/apps/drawio/metadata/description.md:25](</home/liam/devel/ci/CI-Marketplace/apps/drawio/metadata/description.md:25>); [../CI-Marketplace/apps/drawio/metadata/description.md:30](</home/liam/devel/ci/CI-Marketplace/apps/drawio/metadata/description.md:30>); [../CI-Marketplace/apps/inkscape/docker-compose.json:7](</home/liam/devel/ci/CI-Marketplace/apps/inkscape/docker-compose.json:7>); [../CI-Marketplace/apps/inkscape/metadata/description.md:14](</home/liam/devel/ci/CI-Marketplace/apps/inkscape/metadata/description.md:14>); [/home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/frames.json:948](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/frames.json:948>)

### tehrani-05 · P2 · living-sign caption, More and steps; cut 09

An email-to-table flow is a real Activepieces use, and Nasrin already checks/corrects the result. The script still presumes a configured mailbox trigger, accessible table, field mapping and published workflow. The installed platform does not establish them, and 'every order email' is broader than a verified configured trigger.

**Recommendation:** Describe Nasrin's configured order-email flow and the rows it prepares for review. Scope the connected mailbox/table and mapped order fields in a concise note/detail; retain her evening check. Keep the table generic within this beat's declared app metadata, and avoid implying automatically reconciled inventory or guaranteed processing of every possible message.

**Evidence:** [content/families/tehrani.json:725](</home/liam/devel/ci/CI-Virtual-Home/content/families/tehrani.json:725>); [content/families/tehrani.json:762](</home/liam/devel/ci/CI-Virtual-Home/content/families/tehrani.json:762>); [../CI-Marketplace/apps/activepieces/metadata/description.md:32](</home/liam/devel/ci/CI-Marketplace/apps/activepieces/metadata/description.md:32>); [../CI-Marketplace/apps/activepieces/docker-compose.json:6](</home/liam/devel/ci/CI-Marketplace/apps/activepieces/docker-compose.json:6>); [reference/story/family-audit-batch-07-2026-12-18/script-snapshot.json:2340](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-07-2026-12-18/script-snapshot.json:2340>); [/home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/frames.json:1221](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/frames.json:1221>)

### tehrani-06 · P2 · laundry-receipt; kitchen-subs; kitchen-calendar captions/More/steps

The recurring wash, entered renewal dates and shared calendar are sound. Their setup is distinct: Vikunja needs a due/recurrence/reminder choice; Wallos needs enabled reminder delivery; Baikal needs the shared calendar and connected CalDAV phone clients. Current steps largely describe tasks/dates without those connections. These are unverified settings, not broken apps.

**Recommendation:** Keep all three purposes. Add the first Sunday/reminder choice to Vikunja's short steps, anchor Wallos reminders in Saeed's entered dates and configured delivery setting, and briefly establish both Baikal calendar clients. Preserve the Wallos logo-fetch note and home-Wi-Fi boundary. Do not invent an email/push provider or say outside delivery is required for in-app reminders.

**Evidence:** [content/families/tehrani.json:956](</home/liam/devel/ci/CI-Virtual-Home/content/families/tehrani.json:956>); [content/families/tehrani.json:1089](</home/liam/devel/ci/CI-Virtual-Home/content/families/tehrani.json:1089>); [content/families/tehrani.json:1131](</home/liam/devel/ci/CI-Virtual-Home/content/families/tehrani.json:1131>); [../CI-Marketplace/apps/vikunja/docker-compose.json:14](</home/liam/devel/ci/CI-Marketplace/apps/vikunja/docker-compose.json:14>); [../CI-Marketplace/apps/wallos/metadata/description.md:33](</home/liam/devel/ci/CI-Marketplace/apps/wallos/metadata/description.md:33>); [../CI-Marketplace/apps/baikal/metadata/description.md:8](</home/liam/devel/ci/CI-Marketplace/apps/baikal/metadata/description.md:8>); [../CI-Marketplace/apps/baikal/metadata/description.md:12](</home/liam/devel/ci/CI-Marketplace/apps/baikal/metadata/description.md:12>); [/home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/frames.json:1676](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/frames.json:1676>); [/home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/frames.json:2040](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/frames.json:2040>)

### tehrani-07 · P3 · Author notes and front-ride day summary

An author note describes a Docuseal supplier-signing scene, but there is no such app/stop in the current tour: living-sign is Activepieces. This is inherited annotation, not rendered narration. The ride day line previews departing for an interview while the selected stop logs the return; that is minor summary polish, not an impossible chronology.

**Recommendation:** Remove the obsolete signing annotation and reconcile the notes with the actual flow/guest-list tasks. Optionally align the day line to logging the interview ride at the street door. Keep all existing IDs and scenes; do not reintroduce signing or relocate the ride.

**Evidence:** [content/families/tehrani.json:60](</home/liam/devel/ci/CI-Virtual-Home/content/families/tehrani.json:60>); [content/families/tehrani.json:725](</home/liam/devel/ci/CI-Virtual-Home/content/families/tehrani.json:725>); [content/families/tehrani.json:1306](</home/liam/devel/ci/CI-Virtual-Home/content/families/tehrani.json:1306>); [content/families/tehrani.json:1389](</home/liam/devel/ci/CI-Virtual-Home/content/families/tehrani.json:1389>)

### tehrani-08 · P2 · closing.body and actual CTA

Closing.body invites Hub-store browsing while See Companion Core opens the hardware page. The final invitation and destination disagree.

**Recommendation:** Lead to seeing how Companion Core fits the shop/reporting household. Preserve the exact CTA label/URL, existing app links and engine-added signoff.

**Evidence:** [content/families/tehrani.json:1378](</home/liam/devel/ci/CI-Virtual-Home/content/families/tehrani.json:1378>); [content/families/tehrani.json:1379](</home/liam/devel/ci/CI-Virtual-Home/content/families/tehrani.json:1379>)

## Every stop: fixed scene and app details

The person column uses the authored member when present. For shared legacy beats, it lists only cast members named in the caption, marked “caption”; it does not change tour attribution.

| Stop | Headline | App | Person | Use | Scene description | Active element | Verdict | Recommendation |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | A delivery for the upstairs flat | Setup / family context | Nasrin / Saeed (caption) | Approved setup or family context | First run; wide view of front door | front door; caption navigation only | Keep | Keep the warm named setup and upstairs destination. |
| 02 `ftue-unbox` | What is inside the package | Setup / family context | Saeed (caption) | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the concise package sequence and existing controls. |
| 03 `ftue-plug-in` | Plugged in on the desk | Setup / family context | Nasrin / Saeed (caption) | Approved setup or family context | First run; close view of core | core; caption navigation only | Keep | Keep named participation and existing wake emphasis. |
| 04 `ftue-join` | Nasrin joins from her phone | Setup / family context | Nasrin (caption) | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the phone header/rows and sequence. |
| 05 `ftue-pick` | Hermes for Saeed, OpenClaw for Nasrin | [Obsidian](https://hub.ci.computer/store/obsidian), [Invoice Ninja](https://hub.ci.computer/store/invoice-ninja) | Nasrin / Saeed (caption) | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the product names, shared choices and disclosure. |
| 06 `ftue-hello` | Saeed names his agent Barberry | [Hermes](https://hub.ci.computer/store/ci-hermes) | Saeed | an agent that talks to you through the messaging platform you pick | First run; medium view of core | core; More expands text | Revise | Use generic agent wording, replace the naming step with connection setup, and retain supplied-text/human-review boundaries throughout the detail. |
| 07 `nook-start` | One shared start page | [Homarr](https://hub.ci.computer/store/homarr) | Shared / unassigned | one start page for the apps on your Core | Saeed's desk nook; medium view of laptop | laptop; More expands text | Keep | Keep caption and all detail fields as a shared navigation example. |
| 08 `nook-backup` | A weekly copy to a disk | [Duplicati](https://hub.ci.computer/store/duplicati) | Saeed (caption) | back up your files with encryption before they leave your Core | Saeed's desk nook; medium view of ladder shelf | ladder shelf; More expands text | Verify | Keep the local purpose and Friday schedule, but scope accessible invoice exports/notes, destination and backup encryption as configured. |
| 09 `nook-vault` | Checking the sources | [Obsidian](https://hub.ci.computer/store/obsidian) | Saeed | the Obsidian note app in your browser; notes stay as local Markdown files | Saeed's desk nook; medium view of writing desk | writing desk; More expands text | Revise | Remove identity across caption/detail/steps, establish chosen vault access or supplied text, and preserve every human source check and channel note. |
| 10 `nook-archive` | The editor wants the original wording | [ArchiveBox](https://hub.ci.computer/store/archivebox) | Saeed | keep your own searchable archive of web pages | Saeed's desk nook; close view of core | core; More expands text | Keep | Keep the archive-before-removal premise and checked original wording. |
| 11 `nook-merge` | Two papers, two invoices | [Kimai](https://hub.ci.computer/store/kimai) | Saeed | track time per project and client, with reports | Saeed's desk nook; close view of writing desk | writing desk; More expands text | Keep | Keep the two projects, timer switch and report check. |
| 12 `nook-board` | Who approved the grant? | [draw.io](https://hub.ci.computer/store/drawio) | Saeed | draw flowcharts, floor plans and network maps in the browser | Saeed's desk nook; wide view of room | room; More expands text | Verify | Keep the diagram/minutes check and hosted-editor caption; make human saving explicit or omit the unverified folder location in More. |
| 13 `nook-photos` | A shorter piece for print | [CryptPad](https://hub.ci.computer/store/cryptpad) | Saeed | write, draw and plan together | Saeed's desk nook; close view of laptop | laptop; More expands text | Keep | Keep both draft versions and the manual copy/trim steps; do not rename the stable ID. |
| 14 `living-invoice` | Sumac drafts the school's invoice | [Invoice Ninja](https://hub.ci.computer/store/invoice-ninja) | Nasrin | send invoices and quotes, and track expenses and time | The living room; medium view of sofa | sofa; More expands text | Revise | Use a generic agent from Nasrin's supplied list; keep line-by-line review and state her manual approval/save clearly, without adding sending/payment claims. |
| 15 `living-sign` | Every order email becomes a row | [Activepieces](https://hub.ci.computer/store/activepieces) | Nasrin | connect your apps with visual automations | The living room; wide view of sofa | sofa; More expands text | Verify | Scope the existing mail-to-table flow and mapped rows, preserving Nasrin's check/corrections and the generic table reference. |
| 16 `living-customers` | When to call the school | [Twenty](https://hub.ci.computer/store/twenty) | Nasrin | keep customers, deals and custom fields in a CRM you host yourself | The living room; medium view of sofa | sofa; More expands text | Keep | Keep the manually maintained record and callback purpose. |
| 17 `living-visits` | Notebook page visits | [Umami](https://hub.ci.computer/store/umami) | Nasrin | website analytics that keeps visitor data in your hands | The living room; wide view of room | room; More expands text | Keep | Keep the count comparison and public-access note. Treat tracker/endpoint setup as untested, without inventing a product failure or visitor-identification claim. |
| 18 `living-news` | The new-term newsletter | [Listmonk](https://hub.ci.computer/store/listmonk) | Nasrin | write and send newsletters to your own mailing list | The living room; wide view of sofa | sofa; More expands text | Keep | Keep the manual import/write/send sequence and existing provider disclosure. |
| 19 `living-podcast` | Episodes that keep his place | [Audiobookshelf](https://hub.ci.computer/store/audiobookshelf) | Saeed | listen to audiobooks and podcasts and pick up where you left off | The living room; wide view of sofa | sofa; More expands text | Keep | Keep the feed, saved position and phone continuation; use compatible connected-player wording if polishing, without promising universal device support. |
| 20 `laundry-receipt` | A reminder to wash the bedding | [Vikunja](https://hub.ci.computer/store/vikunja) | Nasrin | lists, boards and calendars for tasks, with reminders and recurring jobs | The laundry closet; close view of washing machine | washing machine; More expands text | Verify | Keep the two-week wash; specify the first Sunday and reminder choice concisely without inventing email/push delivery. |
| 21 `balcony-stamp` | Redrawing the stamp in daylight | [Inkscape](https://hub.ci.computer/store/inkscape) | Nasrin | draw logos, diagrams and line art as vector graphics in your browser | The street balcony; medium view of bistro table | bistro table; More expands text | Verify | Keep the redraw and browser access; state manual saving/export to a chosen persistent location or omit the unverified Core storage promise. |
| 22 `kitchen-feeds` | The morning feeds in one place | [FreshRSS](https://hub.ci.computer/store/freshrss) | Saeed | read the sites you follow in one feed, on your own Core | The kitchen; medium view of counter run | counter run; More expands text | Keep | Keep the routine and grouping steps; use available RSS/Atom feeds when specifying inputs rather than implying any URL is automatically a feed. |
| 23 `kitchen-subs` | The papers he pays to read | [Wallos](https://hub.ci.computer/store/wallos) | Saeed | track every subscription you pay for and get a reminder before it renews | The kitchen; close view of sink run | sink run; More expands text | Verify | Keep entered dates and human renewal decision, briefly scope delivery configuration, and preserve the existing logo-fetch note. No savings or bank discovery is needed. |
| 24 `kitchen-calendar` | Deliveries and interviews, one calendar | [Baikal](https://hub.ci.computer/store/baikal) | Nasrin | a small CalDAV and CardDAV server for calendars and contacts | The kitchen; medium view of counter run | counter run; More expands text | Verify | Retain the shared schedule and home-network boundary; briefly name already connected calendar clients in notes/steps. |
| 25 `kitchen-list` | Dinner on delivery days | [HomeHub](https://hub.ci.computer/store/homehub) | Shared / unassigned | a shared household hub for notes, shopping, chores and expenses | The kitchen; medium view of fridge | fridge; More expands text | Keep | Keep manually recorded dinners/delivery days beside the shared list and the existing control structure. |
| 26 `entry-stock` | What came in today's delivery? | [Baserow](https://hub.ci.computer/store/baserow) | Nasrin | build a no-code database for orders, inventory or projects | The entry hall; wide view of room | room; More expands text | Keep | Keep the human count/update steps and one-row-per-item premise. |
| 27 `front-event` | A lettering evening for regulars | [Hi.Events](https://hub.ci.computer/store/hi-events) | Nasrin | create events, share tickets and check guests in with a scanner | Out front; close view of front door | front door; More expands text | Keep | Keep the free RSVP/local check-in example and public-access note. Do not add a paid-ticket or guaranteed-email claim. |
| 28 `front-ride` | Saeed cycles to interviews | [Endurain](https://hub.ci.computer/store/endurain) | Saeed | track runs, rides and gear and see your fitness stats on your own server | Out front; medium view of planter | planter; More expands text | Keep | Keep caption and GPX/sync detail. Polish the day line only if desired; do not add a bike demo or relocate the scene. |
| 29 `outro-street` | Above the shop | Setup / family context | Nasrin / Saeed (caption) | Approved setup or family context | Your turn; wide view of front door | front door; caption navigation only | Keep | Keep the above-the-shop callback and address closing.body separately. |

## Current script and screenshots at every stop

All screenshots come from the current local build. A “More” before/after pair proves only that the detail panel opens. No home in this batch has a dedicated prop demo. Other screenshots show desktop/mobile caption views, not invented app or furniture interactions.

### 01 · A delivery for the upstairs flat

`ftue-delivery` · **Keep**

**Current caption:** Nasrin meets the courier at the building entrance. Saeed carries their Companion Core up the stairs to the flat above her stationery shop.

| Check | Assessment |
| --- | --- |
| Character | Both partners share receiving/carrying the parcel; the shop and upstairs flat match their declared lives. |
| App | Hardware arrival, without an app operation claim. |
| Scene | Building entrance/stair context supports going to the l2 flat; the courier and people may be offscreen. |
| Issue | No attribution or missing-person contradiction. A generic first-run heading labels the phase. |
| Recommendation | Keep the warm named setup and upstairs destination. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/01-mobile.jpg>) |

### 02 · What is inside the package

`ftue-unbox` · **Keep**

**Current caption:** Saeed cuts the tape on the writing desk. Inside are the Core, a power cable, a quick-start guide and a recovery USB drive.

| Check | Assessment |
| --- | --- |
| Character | Saeed unpacks at his reporting workspace. |
| App | Lists the existing setup items without adding capabilities. |
| Scene | Desk/Core view supports narrated unpacking; packaging need not be separately animated. |
| Issue | No concrete copy contradiction. |
| Recommendation | Keep the concise package sequence and existing controls. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/02-mobile.jpg>) |

### 03 · Plugged in on the desk

`ftue-plug-in` · **Keep**

**Current caption:** Saeed plugs the Core in by the desk lamp, and Nasrin presses the button. It wakes and opens its own Wi-Fi network.

| Check | Assessment |
| --- | --- |
| Character | Saeed plugs in and Nasrin presses the button, continuing shared setup. |
| App | Wake/network order fits the existing first-run premise. |
| Scene | Core and desk/lamp context are supported in the captures. |
| Issue | The capture is not a real power/network test. |
| Recommendation | Keep named participation and existing wake emphasis. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/03-mobile.jpg>) |

### 04 · Nasrin joins from her phone

`ftue-join` · **Keep**

**Current caption:** Nasrin joins the Core's own network from her phone's Wi-Fi settings. Then she picks the home network.

| Check | Assessment |
| --- | --- |
| Character | Nasrin joins from her phone after the Core wakes. |
| App | Core network followed by home network is coherent. |
| Scene | Illustrative phone card surrounds the Core; no rendered phone is required. |
| Issue | No room-beat doer rule applies to setup. |
| Recommendation | Keep the phone header/rows and sequence. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/04-mobile.jpg>) |

### 05 · Hermes for Saeed, OpenClaw for Nasrin

`ftue-pick` · **Keep**

**Current caption:** In the Companion Hub store, Saeed picks Hermes and Nasrin picks OpenClaw. The couple adds Obsidian and Invoice Ninja, then walks away.

| Check | Assessment |
| --- | --- |
| Character | Each partner chooses the runtime/app for their own work. |
| App | Hermes and OpenClaw are actual software names; installation-internet disclosure exists. |
| Scene | Core/app-selection card fits first-run. |
| Issue | No personal agent naming occurs here; walking away can precede a later message. |
| Recommendation | Keep the product names, shared choices and disclosure. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/05-mobile.jpg>) |

### 06 · Saeed names his agent Barberry

`ftue-hello` · **Revise**

**Current caption:** Saeed names his agent Barberry and sends a first message. The reply comes from the Core on his desk.

**Agent dialogue (current source):** Hello, Saeed. I am Barberry. Where shall we begin?

| Current detail | Copy |
| --- | --- |
| Before | Saeed kept his reminders in a notebook and wrote each follow-up from a blank page. |
| After | Barberry runs in its own sandbox on the Core. Saeed texts it a few lines and reads whatever draft comes back. |
| Steps | Pick Hermes in the Companion Hub store → Give the agent a name → Send it a first message |
| Fact | Hermes runs in its own sandbox on your Core and talks to you through the messaging platform you pick. |

| Check | Assessment |
| --- | --- |
| Character | Saeed trying a first message fits his note-checking agent use. |
| App | Hermes messaging and the existing channel note are appropriate. |
| Scene | Core desk is shown; More expands authored text only. |
| Issue | Title/body/dialogue and detail.after name a digital persona; a detail step instructs naming it. |
| Recommendation | Use generic agent wording, replace the naming step with connection setup, and retain supplied-text/human-review boundaries throughout the detail. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/06-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/06-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/06-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/06-mobile-more.jpg>) |

### 07 · One shared start page

`nook-start` · **Keep**

**Current caption:** Both laptops open Homarr first. The couple can find their apps on the Core without looking up a separate address for each one.

| Current detail | Copy |
| --- | --- |
| Before | Each app had its own address, kept in a bookmark or in someone's head. |
| After | Homarr lists the apps on the Core on one start page, and each laptop opens it first. |
| Steps | Open Homarr in a browser tab → Add each app on the Core once → Set it as the first page on both laptops |
| Fact | Homarr is one start page for the apps on your Core. |

| Check | Assessment |
| --- | --- |
| Character | A shared app start page supports both partners' laptop work. |
| App | Homarr links manually added app addresses; detail steps accurately describe adding links and setting the page. |
| Scene | The study laptop is visible; the other laptop may be offscreen. |
| Issue | The room heading is a setting, not proof that only Saeed can act. No automatic app discovery is claimed. |
| Recommendation | Keep caption and all detail fields as a shared navigation example. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/07-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/07-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/07-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/07-mobile-more.jpg>) |

### 08 · A weekly copy to a disk

`nook-backup` · **Verify**

**Current caption:** Duplicati copies the shop's invoices and Saeed's notes to a disk on the ladder shelf each Friday. The disk stays in the flat, not with a backup service.

| Current detail | Copy |
| --- | --- |
| Before | Their backups went to Carbonite, away from the flat and out of their sight. |
| After | Duplicati copies the chosen folders to a local disk on the shelf, with encryption, as they leave the Core. |
| Steps | Pick the invoices and the notes folders → Choose the disk on the shelf → Set the Friday schedule |
| Fact | Duplicati backs up your files with encryption before they leave your Core. |

| Check | Assessment |
| --- | --- |
| Character | A weekly copy of shop/reporting files is a practical joint household task. |
| App | Duplicati can back up selected files to a local disk, but the package does not expose those app folders or destination by default. |
| Scene | The ladder shelf is present in main and expanded views. The small disk's connection is unverified, not a missing-room contradiction. |
| Issue | Caption, after/steps and encryption wording presume accessible source files and a configured job/disk. |
| Recommendation | Keep the local purpose and Friday schedule, but scope accessible invoice exports/notes, destination and backup encryption as configured. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/08-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/08-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/08-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/08-mobile-more.jpg>) |

### 09 · Checking the sources

`nook-vault` · **Revise**

**Current caption:** Saeed moved his reporting notes from Evernote to plain files in Obsidian on his Core. Barberry flags missing sources. Saeed checks each one.

| Current detail | Copy |
| --- | --- |
| Before | Years of Saeed's reporting notes lived as pages inside Evernote. |
| After | Obsidian opens the vault in a browser tab from the Core. The notes are Markdown files, and Barberry reads them to list the gaps. |
| Steps | Move the notes into the vault folder → Text Barberry the story's name → Check each listed claim against the file |
| Fact | Obsidian is a note app in your browser. Your notes stay as local Markdown files. |

| Check | Assessment |
| --- | --- |
| Character | Listing missing citations and checking them against the file fits a reporter who retains judgment. |
| App | Obsidian's browser/Markdown use is supported; agent vault access needs its separate configured route. |
| Scene | Writing desk/laptop/shelf are supported; expanded More visibly repeats the agent-reading claim and chat note. |
| Issue | Personal identity remains and the MCP/vault context is implicit; naming a story alone is insufficient setup evidence. |
| Recommendation | Remove identity across caption/detail/steps, establish chosen vault access or supplied text, and preserve every human source check and channel note. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/09-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/09-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/09-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/09-mobile-more.jpg>) |

### 10 · The editor wants the original wording

`nook-archive` · **Keep**

**Current caption:** The council takes down the grant notice just as Saeed’s editor queries a quote. Saeed opens the dated copy in ArchiveBox on the Core and checks the wording.

| Current detail | Copy |
| --- | --- |
| Before | Saeed saved pages to read later in Instapaper, and a page he cited had no copy beside his draft. |
| After | ArchiveBox keeps a dated copy on the Core. Saeed can check a disputed quote against the notice he read when he took the assignment. |
| Steps | Save the grant notice in ArchiveBox → Check the date on the copy → Read the original wording back to the editor |
| Fact | ArchiveBox keeps your own searchable archive of web pages. |

| Check | Assessment |
| --- | --- |
| Character | Checking an editor's queried quotation against an earlier saved notice fits reporting. |
| App | A deliberately saved dated ArchiveBox copy is an appropriate web-archive task; no guarantee that all pages always archive is made. |
| Scene | Core/desk setting fits retrieving a file; no live council webpage is required. |
| Issue | The detail supplies the prior save/date check, so this is not a claim to recover a page never archived. |
| Recommendation | Keep the archive-before-removal premise and checked original wording. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/10-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/10-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/10-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/10-mobile-more.jpg>) |

### 11 · Two papers, two invoices

`nook-merge` · **Keep**

**Current caption:** Saeed spends the morning on the grant story and the afternoon covering a match. On Friday he uses Kimai’s hours per client to bill each paper.

| Current detail | Copy |
| --- | --- |
| Before | Saeed guessed his hours for each commission on Friday evening and invoiced from memory. |
| After | Saeed gives each commission its own project in Kimai on the Core. The client reports show how many hours to bill each paper. |
| Steps | Start the timer for the grant story → Switch projects before covering the match → Check each paper’s hours before invoicing |
| Fact | Kimai tracks time per project and client, with reports. |

| Check | Assessment |
| --- | --- |
| Character | Tracking separate commissions and billing two papers fits freelance work. |
| App | Kimai time reports support human billing; no paid invoicing plugin or Invoice Ninja integration is asserted. |
| Scene | Desk view fits checking client/project hours. |
| Issue | Caption and all detail fields describe deliberate timers/review rather than automatic invoice delivery. |
| Recommendation | Keep the two projects, timer switch and report check. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/11-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/11-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/11-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/11-mobile-more.jpg>) |

### 12 · Who approved the grant?

`nook-board` · **Verify**

**Current caption:** The paper wants a diagram beside Saeed’s story. In draw.io on the Core he draws three committees and marks the one that approved the grant.

| Current detail | Copy |
| --- | --- |
| Before | His flowcharts lived in Lucidchart, away from the notes they explained. |
| After | Saeed keeps the draw.io file beside his reporting notes on the Core. He checks the diagram against the minutes before it goes to the paper. |
| Steps | Draw a shape for each committee → Mark the vote that released the funds → Check the dates against the minutes |
| Fact | draw.io draws flowcharts, floor plans and network maps in the browser. |

| Check | Assessment |
| --- | --- |
| Character | A checked committee diagram supports Saeed's grant story. |
| App | The Core-hosted draw.io editor fits. The More-only saved-file location is separate from hosting. |
| Scene | Desk nook matches; the actual expanded view shows the Core-folder claim. |
| Issue | detail.after puts the file beside notes on the Core without an established save destination; caption/steps/fact otherwise fit. |
| Recommendation | Keep the diagram/minutes check and hosted-editor caption; make human saving explicit or omit the unverified folder location in More. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/12-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/12-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/12-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/12-mobile-more.jpg>) |

### 13 · A shorter piece for print

`nook-photos` · **Keep**

**Current caption:** The editor has room for half the story. Saeed opens a fresh pad in CryptPad on the Core and cuts the grant piece down to one column.

| Current detail | Copy |
| --- | --- |
| Before | In Google Workspace, Saeed kept writing over the long draft as the space in the paper shrank. |
| After | Saeed keeps the full article and the print version in separate pads on the Core. He can still use the longer piece for the weekend edition. |
| Steps | Start a second pad for the print edition → Copy the full draft into it → Trim the copy to one column |
| Fact | CryptPad lets you write, draw and plan together. |

| Check | Assessment |
| --- | --- |
| Character | Keeping a full article and a shorter print copy fits an editor's space change. |
| App | Separate CryptPad pads and manual copying/trimming support this writing task. |
| Scene | The laptop/desk view is appropriate despite the stable legacy beat ID mentioning photos. |
| Issue | No photos, remote coauthor access or automatic version conversion are claimed by the actual text. |
| Recommendation | Keep both draft versions and the manual copy/trim steps; do not rename the stable ID. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/13-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/13-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/13-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/13-mobile-more.jpg>) |

### 14 · Sumac drafts the school's invoice

`living-invoice` · **Revise**

**Current caption:** A school orders notebooks. Sumac drafts the invoice in Invoice Ninja from Nasrin's list, and she reads every line first.

**Agent dialogue (current source):** Here is the draft. Please read each line.

| Current detail | Copy |
| --- | --- |
| Before | Nasrin typed every school invoice into QuickBooks by hand, from the order list. |
| After | Sumac opens Invoice Ninja in its own browser and drafts the invoice from Nasrin's list. She reads every line before it stands. |
| Steps | List the school's items and amounts → Sumac drafts the invoice in Invoice Ninja → Read every line before it stands |
| Fact | Invoice Ninja sends invoices and quotes and tracks expenses and time. |

| Check | Assessment |
| --- | --- |
| Character | Nasrin supplies the school's order and checks the invoice as the business owner. |
| App | Browser preparation in Invoice Ninja is plausible; no card payment or automatic email sending is claimed. |
| Scene | The sofa matches both main and expanded views; the order may be offscreen. |
| Issue | Personal agent identity appears in title/body/after/steps/profile. 'Before it stands' gives an indistinct approval endpoint. |
| Recommendation | Use a generic agent from Nasrin's supplied list; keep line-by-line review and state her manual approval/save clearly, without adding sending/payment claims. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/14-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/14-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/14-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/14-mobile-more.jpg>) |

### 15 · Every order email becomes a row

`living-sign` · **Verify**

**Current caption:** When an order email arrives, Activepieces on the Core adds a line to the shop's stock table. Nasrin checks the lines on the sofa each evening.

| Current detail | Copy |
| --- | --- |
| Before | Order emails were copied into the stock table by hand, and some were forgotten until a customer asked. |
| After | Activepieces watches for the order email and adds the line to the stock table on the Core. Nasrin reads it and corrects anything wrong. |
| Steps | Pick the order email as the starting point → Add the step that writes a stock line → Check the new lines each evening |
| Fact | Activepieces connects your apps with visual automations. |

| Check | Assessment |
| --- | --- |
| Character | Nasrin checking order rows each evening fits shop administration. |
| App | Activepieces supports configured email-trigger/actions; the mailbox/table/mapping are unverified. |
| Scene | Sofa view supports checking a screen; the More expansion is visible text, not a running automation. |
| Issue | Caption/title and after/steps treat the flow as automatic for every order without establishing its configured connections. |
| Recommendation | Scope the existing mail-to-table flow and mapped rows, preserving Nasrin's check/corrections and the generic table reference. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/15-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/15-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/15-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/15-mobile-more.jpg>) |

### 16 · When to call the school

`living-customers` · **Keep**

**Current caption:** Schools and offices reorder every term. Nasrin keeps a record for each customer in Twenty, with the last order and a date to call back.

| Current detail | Copy |
| --- | --- |
| Before | Nasrin kept her customer list in Salesforce, apart from the orders. |
| After | Twenty holds each customer's record on the Core, with the last order and a date to call back. |
| Steps | Add each school or office as a company → Note the last term's order → Set a date to call back |
| Fact | Twenty keeps customers, deals and custom fields in a CRM you host yourself. |

| Check | Assessment |
| --- | --- |
| Character | Schools/offices reordering each term motivate customer records and callback dates. |
| App | Twenty companies/custom fields support last-order notes and dates, entered by Nasrin. |
| Scene | Living-room/sofa context fits administrative work. |
| Issue | No automatic order import, dialer or payment feature is asserted in caption or detail. |
| Recommendation | Keep the manually maintained record and callback purpose. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/16-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/16-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/16-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/16-mobile-more.jpg>) |

### 17 · Notebook page visits

`living-visits` · **Keep**

**Current caption:** From the sofa, Nasrin checks the weekly visits to the order page in Umami. She compares the new notebook range with the old one.

| Current detail | Copy |
| --- | --- |
| Before | Visits to the order page were counted in Google Analytics. |
| After | Umami counts the same visits and keeps the figures on the Core. Nasrin reads them from the sofa. |
| Steps | Add the order page to Umami → Read the weekly visit counts → Compare the new range with the old |
| Fact | Umami is website analytics that keeps visitor data in your hands. |

| Check | Assessment |
| --- | --- |
| Character | Nasrin compares attention to two notebook ranges, a concrete shop decision. |
| App | Configured Umami page analytics fit; the existing outside-access note scopes collection. |
| Scene | Living-room view supports reading counts, not a live website demonstration. |
| Issue | The detail's 'same visits' can refer to the same order page; it need not promise identical metrics to Google Analytics. |
| Recommendation | Keep the count comparison and public-access note. Treat tracker/endpoint setup as untested, without inventing a product failure or visitor-identification claim. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/17-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/17-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/17-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/17-mobile-more.jpg>) |

### 18 · The new-term newsletter

`living-news` · **Keep**

**Current caption:** Nasrin writes the new-term newsletter on the sofa after closing. Listmonk keeps the subscriber list on the Core and sends the letter through a mail provider.

| Current detail | Copy |
| --- | --- |
| Before | Nasrin's subscriber list and each newsletter sat in Mailchimp. |
| After | Listmonk keeps the subscriber list on the Core. She writes the letter there and sends it through a mail provider. |
| Steps | Import the subscriber list into Listmonk → Write the new-term letter → Send it through the mail provider |
| Fact | Listmonk writes and sends newsletters to your own mailing list. |

| Check | Assessment |
| --- | --- |
| Character | A new-term newsletter to the shop's subscriber list fits Nasrin's work. |
| App | Listmonk list/campaign use and the explicitly external mail provider are correctly scoped in body, note and detail. |
| Scene | Writing after closing on the sofa is plausible; recipients may be offscreen. |
| Issue | No delivery guarantee, automatic consent inference or local-only email route is claimed. |
| Recommendation | Keep the manual import/write/send sequence and existing provider disclosure. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/18-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/18-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/18-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/18-mobile-more.jpg>) |

### 19 · Episodes that keep his place

`living-podcast` · **Keep**

**Current caption:** Saeed follows a local history podcast for his story. Audiobookshelf keeps the episodes on the Core and picks up where he left off on any device.

| Current detail | Copy |
| --- | --- |
| Before | Saeed's podcast subscriptions and listening history lived in Apple Podcasts. |
| After | Audiobookshelf holds the episodes and his place in each on the Core, and any device picks up where he stopped. |
| Steps | Add the podcast's feed to Audiobookshelf → Play an episode on the sofa → Pick it up again on the phone |
| Fact | Audiobookshelf lets you listen to audiobooks and podcasts, and pick up where you left off on any device. |

| Check | Assessment |
| --- | --- |
| Character | A local-history podcast can support Saeed's story without adding cultural biography. |
| App | Audiobookshelf can download a feed and retain progress across compatible connected clients. |
| Scene | Sofa listening fits a home with no TV; no speaker animation is needed. |
| Issue | 'Any device' is ordinary multi-client language, not evidence every possible device or remote route was tested. |
| Recommendation | Keep the feed, saved position and phone continuation; use compatible connected-player wording if polishing, without promising universal device support. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/19-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/19-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/19-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/19-mobile-more.jpg>) |

### 20 · A reminder to wash the bedding

`laundry-receipt` · **Verify**

**Current caption:** Every other Sunday, Vikunja reminds Nasrin to wash the bedding. She ticks it off at the machine, and the task repeats in a fortnight.

| Current detail | Copy |
| --- | --- |
| Before | The wash days lived in Todoist as one-off reminders that Nasrin retyped each fortnight. |
| After | Vikunja repeats the job on its own schedule and keeps the list on the Core, shared with Saeed. |
| Steps | Add the bedding wash as a task → Set it to repeat every second Sunday → Tick it off at the machine |
| Fact | Vikunja gives you lists, boards and calendars for tasks, with reminders and recurring jobs. |

| Check | Assessment |
| --- | --- |
| Character | Nasrin's repeating bedding wash is a sensible home task shared with Saeed. |
| App | Vikunja supports fixed recurrence and separately configured reminders, including UI notifications. |
| Scene | Actual washer/dryer match the main and expanded views. |
| Issue | The task steps set recurrence but do not explicitly choose the first due date/reminder; saved notification settings remain unverified. |
| Recommendation | Keep the two-week wash; specify the first Sunday and reminder choice concisely without inventing email/push delivery. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/20-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/20-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/20-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/20-mobile-more.jpg>) |

### 21 · Redrawing the stamp in daylight

`balcony-stamp` · **Verify**

**Current caption:** Nasrin redraws the shop's gift-wrap stamp at the balcony table in the morning light. Inkscape saves it as a vector file on the Core.

| Current detail | Copy |
| --- | --- |
| Before | The stamp artwork was an Adobe Illustrator file that only one laptop could open. |
| After | Inkscape opens in a browser tab served by the Core, so the artwork opens on any laptop in the flat. |
| Steps | Open Inkscape in a browser tab → Redraw the stamp's border and lettering → Save the file on the Core |
| Fact | Inkscape draws logos, diagrams and line art as vector graphics, in your browser. |

| Check | Assessment |
| --- | --- |
| Character | Vector artwork for the shop's gift-wrap stamp suits Nasrin's business and lettering task. |
| App | Inkscape's browser KasmVNC editor fits; the package does not establish durable central file storage. |
| Scene | Balcony bistro table/chairs are real; the full mobile More view shows the table and browser-access comparison. |
| Issue | Caption/save step imply a Core-resident file, while no persistent volume is declared. Browser access itself is supported. |
| Recommendation | Keep the redraw and browser access; state manual saving/export to a chosen persistent location or omit the unverified Core storage promise. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/21-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/21-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/21-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/21-mobile-more.jpg>) |

### 22 · The morning feeds in one place

`kitchen-feeds` · **Keep**

**Current caption:** Saeed follows council minutes, court lists and two local papers. FreshRSS gathers the sites in one feed on the Core, and he reads it over coffee.

| Current detail | Copy |
| --- | --- |
| Before | Saeed opened a dozen sites one after another each morning to see what had changed. |
| After | FreshRSS pulls the sites he follows into one feed on the Core, so one list shows what is new. |
| Steps | Add each site he follows to FreshRSS → Group the sites by story → Read the new items over coffee |
| Fact | FreshRSS lets you read the sites you follow in one feed, on your own Core. |

| Check | Assessment |
| --- | --- |
| Character | Morning council/court/local-paper reading fits a reporter's routine. |
| App | FreshRSS gathers configured feeds; the details describe grouping and reading, not an AI summary or guaranteed scraping of every arbitrary page. |
| Scene | Kitchen counter and coffee are plausible; a coffee cup can be offscreen. |
| Issue | No concrete contradiction in this configured-feed example. |
| Recommendation | Keep the routine and grouping steps; use available RSS/Atom feeds when specifying inputs rather than implying any URL is automatically a feed. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/22-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/22-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/22-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/22-mobile-more.jpg>) |

### 23 · The papers he pays to read

`kitchen-subs` · **Verify**

**Current caption:** Saeed lists every paper and archive he pays to read. Wallos holds the renewal dates on the Core and reminds him before each one.

| Current detail | Copy |
| --- | --- |
| Before | Saeed tracked his reading subscriptions in Rocket Money. |
| After | Wallos holds the renewal dates on the Core and sends a reminder before each one. He decides whether to keep it. |
| Steps | List each paper and archive he pays for → Add every renewal date → Read the reminder before the date |
| Fact | Wallos tracks every subscription you pay for and reminds you before it renews. |

| Check | Assessment |
| --- | --- |
| Character | Saeed manually lists the papers/archives he pays to read and decides on renewal. |
| App | Wallos tracks entered dates; reminders need its chosen delivery settings. Logo fetching is already disclosed. |
| Scene | Counter view fits checking renewal information. |
| Issue | After/steps presume delivered reminders without an enabled reminder setting being established. |
| Recommendation | Keep entered dates and human renewal decision, briefly scope delivery configuration, and preserve the existing logo-fetch note. No savings or bank discovery is needed. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/23-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/23-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/23-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/23-mobile-more.jpg>) |

### 24 · Deliveries and interviews, one calendar

`kitchen-calendar` · **Verify**

**Current caption:** Supplier deliveries, school visits and Saeed's interviews share one calendar. Baikal serves it from the Core, and both phones read it over the home Wi-Fi.

| Current detail | Copy |
| --- | --- |
| Before | Deliveries lived on a Google Calendar that Saeed never saw, so his interviews clashed with them. |
| After | Baikal serves one calendar from the Core. Deliveries, school visits and interviews sit on it, and both phones read it. |
| Steps | Add the supplier's delivery days → Add Saeed's interviews as they are booked → Check the week from either phone |
| Fact | Baikal is a small CalDAV and CardDAV server for your calendars and contacts. |

| Check | Assessment |
| --- | --- |
| Character | Coordinating Nasrin's deliveries/school visits with Saeed's interviews gives the shared calendar a human purpose. |
| App | Baikal needs compatible clients connected to the same calendar; home-Wi-Fi wording appropriately avoids an unconfigured remote-access claim. |
| Scene | Kitchen view and full mobile More state fit checking the week. |
| Issue | Caption/after/steps do not establish the client connection. The former Google Calendar story describes their prior sharing choices, not a product limitation. |
| Recommendation | Retain the shared schedule and home-network boundary; briefly name already connected calendar clients in notes/steps. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/24-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/24-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/24-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/24-mobile-more.jpg>) |

### 25 · Dinner on delivery days

`kitchen-list` · **Keep**

**Current caption:** At the fridge, the couple plan quick dinners for late delivery days. HomeHub keeps the shopping list beside the week's meal plan.

| Current detail | Copy |
| --- | --- |
| Before | Their lists lived in Cozi, and the shop's late delivery days never made it onto them. |
| After | HomeHub keeps one set of lists on the Core, and the shop's delivery days sit beside the dinners. |
| Steps | Add the week's dinners → Mark the shop's delivery days → Read the list at the fridge |
| Fact | HomeHub is a shared household hub for notes, shopping, chores and expenses, with a recipe book and an expiry tracker. |

| Check | Assessment |
| --- | --- |
| Character | Planning quick dinners around late shop deliveries is a warm joint household task. |
| App | HomeHub notes/recipes/shopping lists can hold the plan and delivery reminders. No dedicated automatic meal planner is required. |
| Scene | Fridge scene matches; the collective room card fits 'the couple' without needing a member badge. |
| Issue | Caption and details do not imply Baikal sync or automatic ingredient transfer. |
| Recommendation | Keep manually recorded dinners/delivery days beside the shared list and the existing control structure. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/25-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/25-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/25-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/25-mobile-more.jpg>) |

### 26 · What came in today's delivery?

`entry-stock` · **Keep**

**Current caption:** Before heading downstairs, Nasrin updates the shop's stock in Baserow. Each item has its own row in the table on the Core.

| Current detail | Copy |
| --- | --- |
| Before | Nasrin kept the stock list as a base in Airtable, and counted the shelves by hand. |
| After | Baserow holds the stock as one table on the Core, with a row for each item. She updates a row when a delivery arrives. |
| Steps | Make a table with a row for each item → Add the shelf counts → Update a row when a delivery arrives |
| Fact | Baserow builds a no-code database for orders, inventory or projects. |

| Check | Assessment |
| --- | --- |
| Character | Nasrin updating shop stock before going downstairs fits her role. |
| App | Baserow item rows/counts are a straightforward manually maintained inventory table. |
| Scene | Entry-hall view supports leaving for the shop; shelves and goods need not be rendered there. |
| Issue | No automatic stock counting, delivery sensing or ERP integration is claimed. |
| Recommendation | Keep the human count/update steps and one-row-per-item premise. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/26-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/26-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/26-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/26-mobile-more.jpg>) |

### 27 · A lettering evening for regulars

`front-event` · **Keep**

**Current caption:** Nasrin invites regulars to a lettering evening at the shop. She uses Hi.Events to check arrivals against the guest list on the Core.

| Current detail | Copy |
| --- | --- |
| Before | Nasrin ran earlier workshops through Eventbrite, with the guest list held there. |
| After | Hi.Events keeps the guest list on the Core. Free events and RSVPs work without a payment provider. |
| Steps | Create the evening as a free event → Invite the shop's regulars → Check guests in at the door |
| Fact | Hi.Events creates events, shares tickets and checks guests in with a scanner. |

| Check | Assessment |
| --- | --- |
| Character | A lettering evening for shop regulars fits the existing stationery business. |
| App | Hi.Events guest lists/free events/check-in fit. The detail's no-payment-provider premise is supported by the actual self-hosted package. |
| Scene | Street/entrance context supports door check-in; regulars and a phone scanner can be narrated. |
| Issue | The public-page caveat already exists and the plan carries it. 'Invite' need not mean an email was successfully delivered by the default log-only mail transport. |
| Recommendation | Keep the free RSVP/local check-in example and public-access note. Do not add a paid-ticket or guaranteed-email claim. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/27-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/27-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/27-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/27-mobile-more.jpg>) |

### 28 · Saeed cycles to interviews

`front-ride` · **Keep**

**Current caption:** Back at the front door, Saeed adds his ride to Endurain. He keeps his routes and gear list on the Core with syncing switched off.

| Current detail | Copy |
| --- | --- |
| Before | Saeed's rides went to Strava, route by route, from the street door onwards. |
| After | Endurain takes each ride as a GPX file and keeps the rides and the bike's gear on the Core. He leaves syncing off. |
| Steps | Finish the ride at the street door → Upload the ride's GPX file to Endurain → Leave syncing off |
| Fact | Endurain tracks runs, rides and gear and shows your fitness stats on your own server. |

| Check | Assessment |
| --- | --- |
| Character | Cycling to interviews and logging the return fits Saeed's existing activity. |
| App | Explicit GPX upload and syncing off are appropriate Endurain boundaries; no automatic recording or health outcome is claimed. |
| Scene | Street entrance/planter view is a return location, not a requirement to render a bicycle. |
| Issue | The day summary can better match logging the return; the stop itself is coherent. |
| Recommendation | Keep caption and GPX/sync detail. Polish the day line only if desired; do not add a bike demo or relocate the scene. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/28-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/28-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/28-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/28-mobile-more.jpg>) |

### 29 · Above the shop

`outro-street` · **Keep**

**Current caption:** The Companion Core in the flat holds Nasrin's notebook orders and the sources behind Saeed's grant story.

| Check | Assessment |
| --- | --- |
| Character | Orders and checked reporting sources bring both partners' work together. |
| App | Summarizes previously introduced records without a new integration or total-privacy claim. |
| Scene | Exterior may refer back to the Core upstairs; the shopfront/building context is established. |
| Issue | No room-beat attribution rule applies to the outro. The separate closing invitation needs alignment. |
| Recommendation | Keep the above-the-shop callback and address closing.body separately. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/29-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/tehrani/29-mobile.jpg>) |

## Closing review

**Current closing:** Your invoices, orders and reporting notes can run on a Companion Core at home. Browse the Companion Hub store and pick your first apps.

**Revise:** The above-shop street callback works. The separate Hub-store invitation does not match the See Companion Core hardware button.

**Recommendation:** Lead to the unchanged Core button with the shop/reporting benefit, preserving label/URL and existing app links. Let the engine add its signoff.

## Ten derived scene-video scripts

These are current plans cut from the tour. They are not ten newly rendered, independently voiced UnCloud episodes. Their issues generally inherit the source-stop issues. A short intentional excerpt is distinguished from a contradiction.

### 01 · Checking the sources

`tehrani-scene-01-nook-vault` · 15.87 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| nook-vault | Saeed moved his reporting notes from Evernote to plain files in Obsidian on his Core. Barberry flags missing sources. Saeed checks each one. | Obsidian, alternative to Evernote | Messages pass through the chat service you choose. |

**Issue:** The exact excerpt inherits a personal agent name and an implicit vault-access route. Its chat-service note is already present.

**Recommendation:** Remove identity and establish selected/supplied article context in source, retaining human checks, per-part disclosure and Core end.

### 02 · Sumac drafts the school's invoice

`tehrani-scene-02-living-invoice` · 15.00 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-invoice | A school orders notebooks. Sumac drafts the invoice in Invoice Ninja from Nasrin's list, and she reads every line first. | Invoice Ninja, alternative to QuickBooks | — |

**Issue:** The hook/body inherit the personal agent identity. Nasrin's list and review already bound the task; no payment processing is asserted.

**Recommendation:** Use generic agent wording and clear human approval/save while preserving Invoice Ninja's comparison and download end. Do not add external sending.

### 03 · Dinner on delivery days

`tehrani-scene-03-kitchen-list` · 15.47 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kitchen-list | At the fridge, the couple plan quick dinners for late delivery days. HomeHub keeps the shopping list beside the week's meal plan. | HomeHub, alternative to Cozi | — |

**Issue:** The joint dinner/list excerpt fits HomeHub's household tools and the fridge scene.

**Recommendation:** Keep the manually recorded meal/delivery plan and Core end; no calendar or recipe automation needs to be invented.

### 04 · A lettering evening for regulars

`tehrani-scene-04-front-event` · 15.87 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| front-event | Nasrin invites regulars to a lettering evening at the shop. She uses Hi.Events to check arrivals against the guest list on the Core. | Hi.Events, alternative to Eventbrite | Public ticket pages need outside access. |

**Issue:** The door/guest-list excerpt fits the shop, and its actual part already carries the public-ticket access note.

**Recommendation:** Keep the narrow check-in task, note and download end; the full tour's free-event detail is compatible and not required to turn this into a payment scene.

### 05 · The editor wants the original wording

`tehrani-scene-05-nook-archive` · 17.87 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| nook-archive | The council takes down the grant notice just as Saeed’s editor queries a quote. Saeed opens the dated copy in ArchiveBox on the Core and checks the wording. | ArchiveBox, alternative to Instapaper | — |

**Issue:** The complete excerpt coherently checks a deliberately saved dated notice against an editor's query.

**Recommendation:** Keep the earlier-archive premise, checked wording, task comparison and Core end; no live recovery or forensic guarantee is needed.

### 06 · Two papers, two invoices

`tehrani-scene-06-nook-merge` · 17.07 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| nook-merge | Saeed spends the morning on the grant story and the afternoon covering a match. On Friday he uses Kimai’s hours per client to bill each paper. | Kimai | — |

**Issue:** The time-per-client excerpt fits freelance billing and does not claim automatic invoice generation.

**Recommendation:** Keep the human use of Kimai reports and download end; preserve its pair-less source chips.

### 07 · Who approved the grant?

`tehrani-scene-07-nook-board` · 16.67 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| nook-board | The paper wants a diagram beside Saeed’s story. In draw.io on the Core he draws three committees and marks the one that approved the grant. | draw.io, alternative to Lucidchart | — |

**Issue:** The current caption says he uses the Core-hosted editor; it does not include the More-only saved-folder claim.

**Recommendation:** Keep the diagram excerpt and Core end. Correct storage detail separately without treating this sound excerpt as an automatic persistence promise.

### 08 · A shorter piece for print

`tehrani-scene-08-nook-photos` · 17.47 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| nook-photos | The editor has room for half the story. Saeed opens a fresh pad in CryptPad on the Core and cuts the grant piece down to one column. | CryptPad, alternative to Google Workspace | — |

**Issue:** The print-edit excerpt fits CryptPad and the reporting thread. The legacy ID is not an actual photo claim.

**Recommendation:** Keep the shorter-copy task, existing comparison and download end; do not rename the stable ID.

### 09 · Every order email becomes a row

`tehrani-scene-09-living-sign` · 17.07 s · **Verify**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-sign | When an order email arrives, Activepieces on the Core adds a line to the shop's stock table. Nasrin checks the lines on the sofa each evening. | Activepieces, alternative to Zapier | — |

**Issue:** The exact standalone caption inherits the unqualified email-to-table flow and 'every' hook.

**Recommendation:** Scope the configured trigger/table and mapped rows while retaining Nasrin's corrections, existing service chips and Core end.

### 10 · When to call the school

`tehrani-scene-10-living-customers` · 16.67 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-customers | Schools and offices reorder every term. Nasrin keeps a record for each customer in Twenty, with the last order and a date to call back. | Twenty, alternative to Salesforce | — |

**Issue:** The last-order/callback excerpt fits Nasrin's manually maintained CRM records.

**Recommendation:** Keep the narrow customer-record task and download end without adding sales automation or payment features.

## Character ads

### Nasrin · tehrani-nasrin

**Current hook:** Sumac drafts the school's invoice

**Current captions:** A school orders notebooks. Sumac drafts the invoice in Invoice Ninja from Nasrin's list, and she reads every line first.

**Revise:** The manifest selects living-invoice, including a named digital agent in the hook/body. The school-order purpose and human review are sound; the Core CTA matches its destination.

**Recommendation:** Regenerate from generic-agent source with Nasrin supplying and approving the invoice. Preserve disclosures and avoid claims of payment processing or automatic sending.

### Saeed · tehrani-saeed

**Current hook:** Checking the sources

**Current captions:** Saeed moved his reporting notes from Evernote to plain files in Obsidian on his Core. Barberry flags missing sources. Saeed checks each one.

**Revise:** The manifest selects nook-vault, inheriting the personal identity and an unverified configured vault route. An empty manifest notes array does not prove the actual renderer dropped the source chat-service note.

**Recommendation:** Regenerate after identity/context scoping, retaining Saeed's source check, existing channel disclosure and Core CTA.

## Short-film selection

**Revise:** The eight selected parts are plug-in, phone join, greeting, source check, school invoice, dinner list, lettering event and outro. They form a coherent shop/reporting/home introduction, but inherit the named identities and vault-access qualification. The ~82.7-second plan and null voiceSha are not audiovisual-master evidence.

**Recommendation:** Keep the selection and human participation/checks; remove personal agent identities and scope the supplied/connected article context before parent regeneration/timing. Preserve the actual chat/public-access notes. Unselected backup/editor-storage/flow details need not be transplanted into this film.

| Selected stop | Current caption |
| --- | --- |
| ftue-plug-in | Saeed plugs the Core in by the desk lamp, and Nasrin presses the button. It wakes and opens its own Wi-Fi network. |
| ftue-join | Nasrin joins the Core's own network from her phone's Wi-Fi settings. Then she picks the home network. |
| ftue-hello | Saeed names his agent Barberry and sends a first message. The reply comes from the Core on his desk. |
| nook-vault | Saeed moved his reporting notes from Evernote to plain files in Obsidian on his Core. Barberry flags missing sources. Saeed checks each one. |
| living-invoice | A school orders notebooks. Sumac drafts the invoice in Invoice Ninja from Nasrin's list, and she reads every line first. |
| kitchen-list | At the fridge, the couple plan quick dinners for late delivery days. HomeHub keeps the shopping list beside the week's meal plan. |
| front-event | Nasrin invites regulars to a lettering evening at the shop. She uses Hi.Events to check arrivals against the guest list on the Core. |
| outro-street | The Companion Core in the flat holds Nasrin's notebook orders and the sources behind Saeed's grant story. |

## Recommended next update

- Remove both personal agent identities/personality records from profiles, jobs where applicable, captions, dialogue, all detail fields/naming steps and author notes. Preserve cast, operational settings, attribution and stable IDs.
- Scope chosen Obsidian vault access or supplied story text, Duplicati's accessible file exports/destination and manual editor-file saving. Treat these as deployment prerequisites, not product failures or proof from More navigation.
- Bound the configured Activepieces trigger/table/mapping and preserve Nasrin's review. Clarify Vikunja reminder selection, Wallos delivery settings and Baikal's connected calendar clients in concise existing detail/note copy.
- Keep the already present chat, mail-provider, public-access, logo-fetch and optional-sync boundaries. Retain the sound time reports, archive, print edit, CRM, newsletter, feeds, household list and free-event examples.
- Remove the stale Docuseal annotation, optionally align the ride day summary, and lead closing.body to the existing Core CTA.
- Parent can regenerate ten derived scripts, two character ads and the film plan/timing from approved future copy. Preserve every existing app, pose, scene, More control and comparison mapping.

## Product evidence

- [Duplicati Docker configuration](https://docs.duplicati.com/platform-specific-guides/using-duplicati-from-docker.md): The container needs configured persistent/source/destination access. This distinguishes its settings directory from the files being backed up; the actual Hub package mounts only its own /data settings directory. No household job, disk connection or restore was tested.

- [Obsidian MCP implementation](https://raw.githubusercontent.com/MarkusPfundstein/mcp-obsidian/main/README.md): Vault reading/searching uses the Obsidian Local REST API plugin, host and API-key configuration. This matches the marketplace MCP entry's prerequisites; it does not establish Saeed's selected vault or an enabled route from Hermes.

- [draw.io file-storage choices](https://www.drawio.com/docs/getting-started/save-diagram-files/): The user chooses where to save diagram files; serving the editor does not itself store them. This matches the inspected stateless Hub package and does not prove a Core folder beside the reporting notes is accessible.

- [Activepieces flow building](https://www.activepieces.com/docs/flows/building-flows): A flow combines a configured trigger with actions; required fields must be completed before publishing. It supports the intended email/table workflow, not proof of the couple's connected mailbox, table, credentials or item mapping.

- [Vikunja dates and reminders](https://vikunja.io/help/dates-and-reminders/): Due dates, recurrence and reminders are separate settings. A reminder can appear in the UI; email is optional. A fixed two-week interval starting on a Sunday is a reasonable task premise, but its saved settings were not checked.

- [Baikal official introduction](https://sabre.io/baikal/): Baikal provides CalDAV/CardDAV service to compatible clients. This supports the shared calendar with configured phone clients, not a complete phone-calendar setup supplied automatically by installation.

- [Hi.Events first-event guide](https://hi.events/docs/help-center/getting-started/creating-your-first-event): Events and free-event use are supported; a draft is distinct from a published public event. The inspected self-hosted package separately states payments are optional and defaults email to logging. Local check-in is plausible; public reachability or delivered invitations were not tested.

## Limits

- This is a read-only production audit; the sole Phase2 write is this report. No Tehrani source, bake, app configuration, house/plan, shared code, capture or manifest was changed.
- All 29 source captions, 23 complete detail records (before/after/steps/fact), profiles/jobs/limits, home spots/day lines, capabilities/dialogue/notes and closing were read. Current More UI renders before/after only (assets/story/popup.ts:305); steps/fact were audited as authored source/review copy, not assumed spoken or shown in those screenshots.
- Inspected both complete main contact sheets and selected full expanded states: 08 desktop/mobile, 09 desktop, 12 desktop, 14 desktop, 15 mobile, 20 desktop, 21 mobile, 24 mobile and 27 desktop. Main sheets provide the corresponding before views. The index records 58 main and 46 expanded frames with text changes for all 23 detailed stops in both viewports.
- Capture metrics record zero horizontal page overflow, zero demo pins and maximum target overlap about 9.91%. Bounded panels can scroll; initial footer/price cropping is not automatically inaccessible text. Capture success and Keep are not geometry, app-operation or release certifications.
- No rendered people, second laptop, bicycle, stationery stock or animated digital workflow is required for reasonable offscreen narration. The small backup disk is a narrated device; its actual connection remains unverified.
- Seven focused primary sources and relevant Hub packages/catalog/app-media were checked. No installed vault/plugin/API route, model/provider selection, backup mount/job/restore, persistent editor path, workflow connection, notification delivery, phone client, mail delivery or public endpoint was operated or configured.
- Shared room/household narration was assessed against actual badges and story context. The First run/outro phase labels and collective HomeHub/Homarr actions do not create an invented member-attribution violation.
- Reviewed all ten exact script hooks/parts/notes/chips/ends, both current ads and the eight-part film selection. Complete excerpts were distinguished from More-only claims, and existing notes were not presumed omitted by the renderer. These plans are not new independently voiced 18-second masters.
- Used the recorded cost-reference method for the occupied l2 household unit only, excluding shops, other flats, shared stairs/lobby/common space and exterior areas. Its historical construction comparison is not a current property price, whole-building cost, household income or narrative fact.
- Existing-media/inventory and product QA images are not family-session or audiovisual approval. No further local master discovery or new render was run. Paid/free claims were kept task-specific: a free RSVP does not prove mail/public setup, and invoicing does not imply payment processing.

[Desktop contact sheet](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/contact-sheets/tehrani-desktop.jpg>) · [Mobile contact sheet](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/contact-sheets/tehrani-mobile.jpg>)
