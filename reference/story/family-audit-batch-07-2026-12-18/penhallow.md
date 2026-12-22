> Historical audit: recommendations are implemented in the [current penhallow script](../family-copy-update-batch-07-2026-12-18/penhallow.md). Screenshots below are preserved from the pre-update packet; current Desktop files contain fresh captures.

# Penhallow · Garden Flat · critical script review

18 December 2026 · [Batch summary](README.md) · [All-home tracker](../family-review-program/README.md)

Review and recommendations only. Current source copy is quoted below. Apps, scenes, interactions and production scripts have not been rewritten in this audit.

The 29-stop tour gives Wilfred's two-client work, Anwen's cooking and terrace care, and nine-year-old Petra's reading and creativity distinct purposes. The geographic route and the day outline are coherent; later seasons and weekend examples need not occur on installation day. Both contact sheets support the chosen rooms and major props. The main copy correction is pervasive agent identity language. File destinations, backup access, reading voices and connected clients need scoped setup verification. All 23 detail objects were reviewed, including hidden steps/fact; current More UI displays before/after only. This is an editorial audit of authored scripts and captured UI, not operating-app or audiovisual approval.

## Reference facts and current copy

| Detail | Reference |
| --- | --- |
| Home | Garden Flat |
| Family / source variant | Penhallow · penhallow |
| Estimated construction comparison | $220,000; approximately 126 m² / 1,361 sq ft of modeled indoor rooms. Historical 2024 benchmark, not a current valuation or fixed story fact. [Method](cost-reference.json). |
| Current headline | A level flat, a quiet terrace and one Companion Core. |
| Current family introduction | Wilfred, a retired solicitor, still advises two clients from the Study, where the Core sits. Anwen cooks and keeps the terrace, and their grandchild Petra has the room with the desk. One Companion Core serves all three. |
| Source | [content/families/penhallow.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/penhallow.json) |
| Camera lock | [content/families/penhallow.bake.json](/home/liam/devel/ci/CI-Virtual-Home/content/families/penhallow.bake.json) |
| Tour on published site | [Published scene](https://homes.ci.computer/room-creator?mode=view&house=garden-flat&family=penhallow) · may differ from the captured local build. |

Home, cast, roles, existing apps and scene elements are retained for any later copy pass. Headlines and captions are current editorial copy, not immutable facts. Construction estimates must not be used to infer family income or a real location.

## People and established interests

| Person | Age / role | Work | Authored profile or interests |
| --- | --- | --- | --- |
| Wilfred | 67 / grandparent | retired solicitor, still advises two clients | Wilfred is a retired solicitor who still advises two clients from the Study, where the Core sits. His folders and drafts sit on the Core, and Tamarind prepares the chores he approves. |
| Anwen | 65 / grandparent | cooks and keeps the terrace | Anwen cooks for the family and keeps the terrace. Her recipes, lists and photographs sit on the Core, and Fenugreek drafts the messages she approves. |
| Petra | 9 / child | primary school | Petra has the room with the desk. She reads, records her own stories and writes the questions for the family quiz. |

Agent/device names and personalities in the quoted source are legacy copy to review. Recommendations use the agent, the local model, Companion Core or the software product name. Actual people retain their names.

## What works

- Wilfred checks the original lease and filed letters; Anwen reads, edits and sends her own invitation. Preserve those human decisions.
- The round-table outline, in-room signature, one-time password handoff and client folders are separate, plausible tasks for the established retired solicitor.
- Petra reads, edits her own recorded story, writes a playful quiz and sketches with Anwen. These fit her age without imposing an invented child-access restriction.
- The study/Core, child's desk, round table, sofa/TV/fireplace, kitchen range/fridge and planted terrace agree with the house, baked poses and inspected images. No new scene or prop is needed.
- Owned music, supplied documents and family photographs keep the comparisons task-specific. Existing internet-installation, chat-transit and extra-camera disclosures are useful and should remain.
- The eight selected film parts form a warm setup-to-family-use arc. Existing speech is approximately 204 words including closing and engine signoff; revisions can stay within the 215-word budget.

## Findings and recommendations

### penhallow-01 · P1 · Members, profiles, day outline, ftue-hello, study-summary, study-folders, kitchen-text, dialogue, details and author notes

Tamarind and Fenugreek remain personal agent identities in visible and hidden copy. Companion personality arrays and the hidden instruction to give the agent a name reinforce personas even though the current UI can label the speaker generically.

**Recommendation:** Remove companion name and personality fields. Replace identity references and self-introductions throughout profiles, day lines, titles, captions, dialogue, every affected detail field and notes with the human's task or the actual software name. Keep runtime, voice, memory, bounded jobs/limits, human names and stable IDs.

**Evidence:** [content/families/penhallow.json:90](</home/liam/devel/ci/CI-Virtual-Home/content/families/penhallow.json:90>); [content/families/penhallow.json:115](</home/liam/devel/ci/CI-Virtual-Home/content/families/penhallow.json:115>); [content/families/penhallow.json:46](</home/liam/devel/ci/CI-Virtual-Home/content/families/penhallow.json:46>); [content/families/penhallow.json:344](</home/liam/devel/ci/CI-Virtual-Home/content/families/penhallow.json:344>); [content/families/penhallow.json:337](</home/liam/devel/ci/CI-Virtual-Home/content/families/penhallow.json:337>); [content/families/penhallow.json:1049](</home/liam/devel/ci/CI-Virtual-Home/content/families/penhallow.json:1049>); [content/families/penhallow.json:1436](</home/liam/devel/ci/CI-Virtual-Home/content/families/penhallow.json:1436>)

### penhallow-02 · P2 · Agent jobs/limits, study-summary, study-folders, kitchen-text and author note

The lease is explicitly connected to Companion Memory and Wilfred checks the original: these are sound qualifications. However, the author note says OpenClaw acts only on Nextcloud, while the summary uses Companion Memory. A sandbox and a Core-hosted UI do not alone establish the selected model's processing location or the authorized folder/browser session. Those household details remain unverified, rather than a demonstrated app failure.

**Recommendation:** Correct the restrictive author note to cover the actual approved document tasks. Preserve supplied lease/letter inputs, original-document checking and Anwen's edit/send decision. If claiming local inference, tie it to the chosen local model; otherwise describe drafting without an absolute processing-location promise. Use concise access/provider notes where necessary, without inventing a native integration or a new approval control.

**Evidence:** [content/families/penhallow.json:92](</home/liam/devel/ci/CI-Virtual-Home/content/families/penhallow.json:92>); [content/families/penhallow.json:378](</home/liam/devel/ci/CI-Virtual-Home/content/families/penhallow.json:378>); [content/families/penhallow.json:1050](</home/liam/devel/ci/CI-Virtual-Home/content/families/penhallow.json:1050>); [content/families/penhallow.json:1436](</home/liam/devel/ci/CI-Virtual-Home/content/families/penhallow.json:1436>); [../CI-Marketplace/apps/ci-openclaw/config.json:15](</home/liam/devel/ci/CI-Marketplace/apps/ci-openclaw/config.json:15>); [../CI-Marketplace/apps/ci-hermes/config.json:15](</home/liam/devel/ci/CI-Marketplace/apps/ci-hermes/config.json:15>)

### penhallow-03 · P2 · study-backup caption, visible More after, hidden steps/fact and derived cut 7

The USB backup is narrated as completed, but the packaged Duplicati container mounts only its own settings state. Client-folder access and the USB destination are not prewired. Its settings-encryption key does not establish an encrypted backup job. The hidden Friday instruction merely looks at the drive; that does not check backup contents or restorability.

**Recommendation:** Frame this as Wilfred's configured encrypted backup job, with a short source/destination setup qualification until verified. Replace the hidden visual-drive check with checking the completed backup and a restore. Retain the shelf/USB premise and Carbonite mapping; do not claim that seeing a drive proves protection.

**Evidence:** [content/families/penhallow.json:449](</home/liam/devel/ci/CI-Virtual-Home/content/families/penhallow.json:449>); [content/families/penhallow.json:480](</home/liam/devel/ci/CI-Virtual-Home/content/families/penhallow.json:480>); [content/families/penhallow.json:492](</home/liam/devel/ci/CI-Virtual-Home/content/families/penhallow.json:492>); [../CI-Marketplace/apps/duplicati/README.md:51](</home/liam/devel/ci/CI-Marketplace/apps/duplicati/README.md:51>); [../CI-Marketplace/apps/duplicati/README.md:73](</home/liam/devel/ci/CI-Marketplace/apps/duplicati/README.md:73>); [../CI-Marketplace/apps/duplicati/docker-compose.json:12](</home/liam/devel/ci/CI-Marketplace/apps/duplicati/docker-compose.json:12>)

### penhallow-04 · P2 · kids-reader caption, visible More after, hidden fact, Petra ad, cut 1 and film

Core library storage is possible in the actual package: it enables the data server and mounts uploads. It still requires the reader's data-source credentials and working route; the package notes a limitation for the plain local port. Read-aloud is real, but a selected device/voice is not verified. This is a setup boundary, not evidence that Koodo cannot host books or that read-aloud necessarily costs money.

**Recommendation:** Keep Petra opening a family-owned ebook and using read-aloud. Scope the Core-library premise with a concise connection/setup note or wording about the connected library. If offline speech is intended, specify an installed system voice; otherwise avoid implying every voice stays local. Carry the corrected standalone wording/note into the cut, ad and film.

**Evidence:** [content/families/penhallow.json:498](</home/liam/devel/ci/CI-Virtual-Home/content/families/penhallow.json:498>); [content/families/penhallow.json:538](</home/liam/devel/ci/CI-Virtual-Home/content/families/penhallow.json:538>); [content/families/penhallow.json:544](</home/liam/devel/ci/CI-Virtual-Home/content/families/penhallow.json:544>); [../CI-Marketplace/apps/koodo-reader/README.md:39](</home/liam/devel/ci/CI-Marketplace/apps/koodo-reader/README.md:39>); [../CI-Marketplace/apps/koodo-reader/README.md:81](</home/liam/devel/ci/CI-Marketplace/apps/koodo-reader/README.md:81>); [content/story/ads.json:5687](</home/liam/devel/ci/CI-Virtual-Home/content/story/ads.json:5687>)

### penhallow-05 · P2 · kids-record caption, hidden export step and cut 8

Petra is already the person saving the file, and visible More correctly says an export goes where she chooses. The specific tablet-to-Core-folder destination is nevertheless unverified; serving AudioMass from the Core does not supply that file handoff. No automatic AudioMass/Nextcloud integration is established or required by the sensible editing task.

**Recommendation:** Keep the cough edit. Make the sequence export, then save/upload to her existing Core folder when that route is available; otherwise retain export to her chosen location and verify the Core handoff separately. Clarify the hidden export step consistently without adding an app or interaction.

**Evidence:** [content/families/penhallow.json:548](</home/liam/devel/ci/CI-Virtual-Home/content/families/penhallow.json:548>); [content/families/penhallow.json:579](</home/liam/devel/ci/CI-Virtual-Home/content/families/penhallow.json:579>); [content/families/penhallow.json:587](</home/liam/devel/ci/CI-Virtual-Home/content/families/penhallow.json:587>); [content/families/penhallow.json:591](</home/liam/devel/ci/CI-Virtual-Home/content/families/penhallow.json:591>); [../CI-Marketplace/apps/audiomass/docker-compose.json:6](</home/liam/devel/ci/CI-Marketplace/apps/audiomass/docker-compose.json:6>)

### penhallow-06 · P2 · kitchen-recipes visible More after and profile storage summary

The caption's linked recipes and rhubarb search suit Logseq. The stronger visible More claim that every recipe becomes a Markdown page on the Core is not established by a container /data mount. The graph type and browser/client file location are unverified. That stronger claim is absent from the exact recipe cut and Anwen ad.

**Recommendation:** Retain the linked-recipe search. Describe the notebook/graph without guaranteeing a server file path unless that destination is configured and verified. Scope any profile-level recipe-storage claim accordingly. The separate stew step is a sensible recipe example and need not be treated as a contradiction with the pudding search.

**Evidence:** [content/families/penhallow.json:974](</home/liam/devel/ci/CI-Virtual-Home/content/families/penhallow.json:974>); [content/families/penhallow.json:1012](</home/liam/devel/ci/CI-Virtual-Home/content/families/penhallow.json:1012>); [content/families/penhallow.json:128](</home/liam/devel/ci/CI-Virtual-Home/content/families/penhallow.json:128>); [../CI-Marketplace/apps/logseq/docker-compose.json:12](</home/liam/devel/ci/CI-Marketplace/apps/logseq/docker-compose.json:12>); [content/story/ads.json:5607](</home/liam/devel/ci/CI-Virtual-Home/content/story/ads.json:5607>)

### penhallow-07 · P2 · kitchen-schedule and kitchen-receipt captions and detail fields

Baikal's visible More already correctly identifies a CalDAV/CardDAV server and its hidden steps connect each phone. Only the short caption blurs entering events in a calendar client with entering them in Baikal. The vault story also needs a deliberately shared household collection and compatible clients connected to this server; two phones do not automatically share a personal vault. Actual clients, access and sharing are untested.

**Recommendation:** Say Anwen adds dates in her calendar app synced through Baikal, retaining the existing client explanation. For VaultWarden, specify intentionally shared household entries and compatible clients connected to their Core. Preserve the existing mappings, family participation and controls; do not introduce an invitation workflow, new service or shared master password.

**Evidence:** [content/families/penhallow.json:1072](</home/liam/devel/ci/CI-Virtual-Home/content/families/penhallow.json:1072>); [content/families/penhallow.json:1100](</home/liam/devel/ci/CI-Virtual-Home/content/families/penhallow.json:1100>); [content/families/penhallow.json:1108](</home/liam/devel/ci/CI-Virtual-Home/content/families/penhallow.json:1108>); [content/families/penhallow.json:1110](</home/liam/devel/ci/CI-Virtual-Home/content/families/penhallow.json:1110>); [content/families/penhallow.json:1118](</home/liam/devel/ci/CI-Virtual-Home/content/families/penhallow.json:1118>); [content/families/penhallow.json:1154](</home/liam/devel/ci/CI-Virtual-Home/content/families/penhallow.json:1154>); [../CI-Marketplace/apps/baikal/config.json:14](</home/liam/devel/ci/CI-Marketplace/apps/baikal/config.json:14>); [../CI-Marketplace/apps/vaultwarden/config.json:17](</home/liam/devel/ci/CI-Marketplace/apps/vaultwarden/config.json:17>)

### penhallow-08 · P2 · terrace-rota caption, visible More after and hidden steps/fact

Donetick supports NFC completion, but attaching an arbitrary tag does not create a task action. The phone, programmed tag, reachable server action and access are unverified. Neither the planter image nor More expansion demonstrates a scan. The watering can can sensibly remain offscreen.

**Recommendation:** Retain the shared watering rota and human completion. Refer concisely to a configured task tag and compatible phone, or use manual completion until that route is verified. Update the hidden tag step to include its task link/action; no new scene prop, demo or paid-plan assertion is needed.

**Evidence:** [content/families/penhallow.json:1263](</home/liam/devel/ci/CI-Virtual-Home/content/families/penhallow.json:1263>); [content/families/penhallow.json:1301](</home/liam/devel/ci/CI-Virtual-Home/content/families/penhallow.json:1301>); [content/families/penhallow.json:1304](</home/liam/devel/ci/CI-Virtual-Home/content/families/penhallow.json:1304>); [../CI-Marketplace/apps/donetick/config.json:14](</home/liam/devel/ci/CI-Marketplace/apps/donetick/config.json:14>); [../CI-Marketplace/apps/donetick/docker-compose.json:6](</home/liam/devel/ci/CI-Marketplace/apps/donetick/docker-compose.json:6>)

### penhallow-09 · P2 · closing.body versus closing.cta

The final authored invitation says to browse the Companion Hub store and pick apps, but the configured family CTA is See Companion Core at /core. Shared end-card alternatives/download links do not make those two authored instructions match.

**Recommendation:** Keep the letters, recipes and photographs payoff, then invite the visitor to see the Companion Core. Preserve the CTA label and destination. Leave the signoff to the engine.

**Evidence:** [content/families/penhallow.json:1426](</home/liam/devel/ci/CI-Virtual-Home/content/families/penhallow.json:1426>); [content/families/penhallow.json:1427](</home/liam/devel/ci/CI-Virtual-Home/content/families/penhallow.json:1427>); [content/families/penhallow.json:1429](</home/liam/devel/ci/CI-Virtual-Home/content/families/penhallow.json:1429>); [assets/story/popup.ts:727](</home/liam/devel/ci/CI-Virtual-Home/assets/story/popup.ts:727>)

### penhallow-10 · P2 · Author QA/media note and review provenance

The hidden note says every app has a QA screenshot and therefore needs no reviewed entry. The current app-media metadata has null screenshots for multiple featured apps; Companion Memory's available shot is expressly sample data, not this family. Captured cards and More states cannot substantiate the note's blanket QA conclusion.

**Recommendation:** Replace that historical assertion with an accurate statement of script/still-UI review and any specific sample-media provenance. Do not imply app operation, complete screenshot coverage, signed-document validity or audiovisual approval from catalog metadata. Preserve the existing fiction and extra-camera disclosures.

**Evidence:** [content/families/penhallow.json:1439](</home/liam/devel/ci/CI-Virtual-Home/content/families/penhallow.json:1439>); [content/story/app-media.json:186](</home/liam/devel/ci/CI-Virtual-Home/content/story/app-media.json:186>); [content/story/app-media.json:841](</home/liam/devel/ci/CI-Virtual-Home/content/story/app-media.json:841>); [content/story/app-media.json:378](</home/liam/devel/ci/CI-Virtual-Home/content/story/app-media.json:378>); [reference/story/family-audit-batch-07-2026-12-18/existing-media.json:1](</home/liam/devel/ci/CI-Virtual-Home/reference/story/family-audit-batch-07-2026-12-18/existing-media.json:1>)

## Every stop: fixed scene and app details

The person column uses the authored member when present. For shared legacy beats, it lists only cast members named in the caption, marked “caption”; it does not change tour attribution.

| Stop | Headline | App | Person | Use | Scene description | Active element | Verdict | Recommendation |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` | A parcel at the front door | Setup / family context | Wilfred / Petra (caption) | Approved setup or family context | First run; wide view of front door | front door; caption navigation only | Keep | Retain the named family participation and level-flat premise. |
| 02 `ftue-unbox` | Four things in the parcel | Setup / family context | Anwen (caption) | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the concise unpacking beat. |
| 03 `ftue-plug-in` | Petra switches on the Core | Setup / family context | Wilfred / Petra (caption) | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the setup and film selection. |
| 04 `ftue-join` | Anwen joins from her phone | Setup / family context | Anwen (caption) | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Preserve the named action and existing phone controls. |
| 05 `ftue-pick` | Two agents, three apps to start | [Nextcloud](https://hub.ci.computer/store/nextcloud), [KitchenOwl](https://hub.ci.computer/store/kitchenowl) | Wilfred / Anwen (caption) | Approved setup or family context | First run; medium view of core | core; caption navigation only | Keep | Keep the choices, three control rows and installation disclosure. |
| 06 `ftue-hello` | Tamarind answers from the desk | [OpenClaw WebCLI](https://hub.ci.computer/store/ci-openclaw) | Wilfred | an agent with browser automation and tool use, running in a sandboxed app on your Core | First run; medium view of core | core; More expands text | Revise | Use a neutral task greeting, replace the name-setting step with choosing a bounded chore, and preserve Wilfred's approval. |
| 07 `study-summary` | Wilfred checks the lease summary | [Companion Memory](https://hub.ci.computer/store/ci-memory) | Wilfred | keeps your digital life on your own disk and gives your agents individual context | Wilfred's study; wide view of core | core; More expands text | Revise | Remove identity language, retain the connected lease and point-by-point check, and scope any local-processing claim. |
| 08 `study-folders` | Two clients, two folders | [Nextcloud](https://hub.ci.computer/store/nextcloud) | Wilfred | your files, calendar and contacts on your own Core, synced to your devices | Wilfred's study; wide view of room | room; More expands text | Revise | Use neutral operational wording and keep the supplied-letter instruction and Wilfred's check. |
| 09 `study-backup` | A backup on the study shelf | [Duplicati](https://hub.ci.computer/store/duplicati) | Wilfred | back up your files with encryption before they leave your Core | Wilfred's study; close view of ladder shelf | ladder shelf; More expands text | Verify | Scope the configured job and replace the hidden check with completion/restore review. |
| 10 `kids-reader` | One more chapter for Petra | [Koodo Reader](https://hub.ci.computer/store/koodo-reader) | Petra | read ebooks in your browser, with notes, highlights and text-to-speech | Petra's room; close view of kids desk | kids desk; More expands text | Verify | Keep the reading payoff with a concise connected-library/voice qualification. |
| 11 `kids-record` | Petra cuts out a cough | [AudioMass](https://hub.ci.computer/store/audiomass) | Petra | edit audio in a browser tab: cut, fade, normalise and export | Petra's room; medium view of kids desk | kids desk; More expands text | Verify | Clarify export then saving to the chosen folder, without inventing an integration. |
| 12 `dining-merge` | Anwen adds to Wilfred’s outline | [CryptPad](https://hub.ci.computer/store/cryptpad) | Wilfred | write, draw and plan together | The round table; medium view of round dining table | round dining table; More expands text | Keep | Keep the collaborative outline and existing Microsoft Office mapping. |
| 13 `dining-sign` | Wilfred passes the tablet | [Docuseal](https://hub.ci.computer/store/docuseal) | Wilfred | fill and sign PDF forms on any device, from your own Core | The round table; medium view of round dining table | round dining table; More expands text | Keep | Retain the prepared document, client signature and human filing. Keep legal claims bounded. |
| 14 `living-note` | A password to share once | [Cryptgeon](https://hub.ci.computer/store/cryptgeon) | Wilfred | send a note or file as a one-time link that destroys itself after it is read | The living room; medium view of sofa | sofa; More expands text | Keep | Keep the limited one-time-link wording; do not enlarge it into universal secrecy. |
| 15 `living-quiz` | Petra writes the family quiz | [Razzia](https://hub.ci.computer/store/razzia) | Petra | run a quiz night for a small group on your own Core | The living room; medium view of sofa | sofa; More expands text | Keep | Keep the playfulness and simple quiz sequence; no invented age restriction is needed. |
| 16 `living-dns` | A fox by the planters | [Frigate](https://hub.ci.computer/store/frigate) | Shared / unassigned | a local video recorder with object detection for your IP cameras | The living room; medium view of tv stand | tv stand; More expands text | Verify | Retain the disclosure and human viewing; verify the configured camera/recording route before claiming operation. |
| 17 `living-listen` | Anwen maps the family’s flights | [AirTrail](https://hub.ci.computer/store/airtrail) | Anwen | log your flights and see your whole travel history on a world map | The living room; medium view of fireplace | fireplace; More expands text | Keep | Keep the manual log and map payoff. |
| 18 `living-pair` | Petra’s school trip photo | [PairDrop](https://hub.ci.computer/store/pairdrop) | Wilfred / Anwen / Petra (caption) | send files between phones and laptops on the same Wi-Fi | The living room; wide view of room | room; More expands text | Keep | Keep the direct device transfer; do not imply it automatically archives the photo on the Core. |
| 19 `kitchen-list` | One list for the whole week | [KitchenOwl](https://hub.ci.computer/store/kitchenowl) | Anwen | a shared grocery list, recipe book, meal planner and expense tracker for the household | The kitchen; close view of counter run | counter run; More expands text | Keep | Keep the concrete dinner-planning motivation and family contributions. |
| 20 `kitchen-recipes` | What can Anwen make with rhubarb? | [Logseq](https://hub.ci.computer/store/logseq) | Anwen | write notes and a daily journal in plain Markdown files | The kitchen; medium view of range | range; More expands text | Verify | Keep the rhubarb search and scope the stronger storage statement in details/profile. |
| 21 `kitchen-text` | Fenugreek drafts the invitation | [Hermes](https://hub.ci.computer/store/ci-hermes) | Anwen | an agent that connects to chat apps, email and more from one self-hosted app | The kitchen; medium view of counter run | counter run; More expands text | Revise | Use Anwen's supplied invitation details and neutral draft wording; retain her edit/send decision and chat-transit disclosure. |
| 22 `kitchen-schedule` | The school run joins the calendar | [Baikal](https://hub.ci.computer/store/baikal) | Anwen | a small CalDAV and CardDAV server for your calendars and contacts | The kitchen; close view of fridge | fridge; More expands text | Verify | Describe entering dates in the calendar app synced through Baikal, preserving the existing client explanation. |
| 23 `kitchen-receipt` | The kitchen password note comes down | [VaultWarden](https://hub.ci.computer/store/vaultwarden) | Shared / unassigned | store every password in a vault you host | The kitchen; close view of sink run | sink run; More expands text | Verify | Specify the shared household collection/entries and compatible connected clients without sharing a master password. |
| 24 `terrace-seasons` | Three springs in the herb garden | [LibrePhotos](https://hub.ci.computer/store/librephotos) | Anwen | find photos by face, object and place, with albums built by date and location | Out on the terrace; medium view of bed | bed; More expands text | Keep | Keep the three-year comparison; describe choosing the April photos if clarifying the album, without inventing automation. |
| 25 `terrace-music` | Sunday lunch on the terrace | [mStream](https://hub.ci.computer/store/mstream) | Anwen | stream your own music from your Core to a browser or an app | Out on the terrace; medium view of patio | patio; More expands text | Keep | Keep the owned-collection boundary and lunch payoff. |
| 26 `terrace-rota` | Whose turn to water the pots? | [Donetick](https://hub.ci.computer/store/donetick) | Anwen | assign and track household chores and recurring tasks, with NFC tag completion | Out on the terrace; medium view of planter | planter; More expands text | Verify | Qualify the configured task tag/compatible phone or retain manual completion until verified. |
| 27 `terrace-sources` | Wilfred plans for the boiler service | [monetr](https://hub.ci.computer/store/monetr) | Wilfred | budget around recurring expenses by setting money aside for upcoming bills and goals | Out on the terrace; medium view of bench | bench; More expands text | Keep | Keep the due-date check and budget allocation with the existing YNAB mapping. |
| 28 `terrace-sketch` | Petra sketches next year’s garden | [Excalidraw](https://hub.ci.computer/store/excalidraw) | Petra | a whiteboard with a hand-drawn look to sketch ideas together | Out on the terrace; medium view of bed | bed; More expands text | Keep | Keep the sketch and shared herb choices without adding a physical drawing board. |
| 29 `outro-street` | From the study to the terrace | Setup / family context | Wilfred / Petra (caption) | Approved setup or family context | Your turn; medium view of street | street; caption navigation only | Keep | Keep the family recap; align only any inherited storage wording with the verified library premise. |

## Current script and screenshots at every stop

All screenshots come from the current local build. A “More” before/after pair proves only that the detail panel opens. No home in this batch has a dedicated prop demo. Other screenshots show desktop/mobile caption views, not invented app or furniture interactions.

### 01 · A parcel at the front door

`ftue-delivery` · **Keep**

**Current caption:** The courier leaves the parcel at the front door. Wilfred carries it down the level passage to the Study, and Petra holds the doors.

| Check | Assessment |
| --- | --- |
| Character | Wilfred carrying the parcel while Petra holds doors is warm shared setup, consistent with the cast. |
| App | Delivery introduces the Core rather than an app capability. |
| Scene | The level passage and study doorway are visible; no rendered courier or parcel animation is required. |
| Issue | No editorial contradiction found. |
| Recommendation | Retain the named family participation and level-flat premise. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/01-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/01-mobile.jpg>) |

### 02 · Four things in the parcel

`ftue-unbox` · **Keep**

**Current caption:** Anwen lifts out the Companion Core, a small computer for the home. Beneath it are a power cable, a quick-start guide and a recovery USB drive.

| Check | Assessment |
| --- | --- |
| Character | Anwen joins the unpacking naturally. |
| App | The Core, cable, guide and recovery USB form the stated four-item parcel. |
| Scene | The study/Core view supports unpacking narration without four rendered objects. |
| Issue | No misleading app or prop demonstration is claimed. |
| Recommendation | Keep the concise unpacking beat. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/02-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/02-mobile.jpg>) |

### 03 · Petra switches on the Core

`ftue-plug-in` · **Keep**

**Current caption:** Wilfred plugs in the Core at his desk. Petra presses the button. The Core wakes and opens its own Wi-Fi network.

| Check | Assessment |
| --- | --- |
| Character | Wilfred connects power and Petra presses the button; their shared setup remains plausible. |
| App | Power and initial Wi-Fi setup fit the product premise. |
| Scene | The Core and desk are visible in both formats. |
| Issue | No new copy concern; the still is not a hardware-operation test. |
| Recommendation | Keep the setup and film selection. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/03-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/03-mobile.jpg>) |

### 04 · Anwen joins from her phone

`ftue-join` · **Keep**

**Current caption:** Anwen joins the Core's own network from her phone's Wi-Fi settings. Then she picks the home network.

| Check | Assessment |
| --- | --- |
| Character | Anwen completing the phone network choice is a sound shared setup action. |
| App | The three Wi-Fi instructions explain the initial connection phase. |
| Scene | The phone instructions overlay the visible Core; a rendered phone is unnecessary. |
| Issue | No attribution defect arises from the First run phase header. |
| Recommendation | Preserve the named action and existing phone controls. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/04-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/04-mobile.jpg>) |

### 05 · Two agents, three apps to start

`ftue-pick` · **Keep**

**Current caption:** In the Companion Hub store, Wilfred picks OpenClaw and Anwen picks Hermes. The family adds Companion Memory, Nextcloud and KitchenOwl, then walks away.

| Check | Assessment |
| --- | --- |
| Character | The two adults choose their respective operational tools and family apps. |
| App | OpenClaw, Hermes, Companion Memory, Nextcloud and KitchenOwl are the existing declared choices; the installation internet note is present. |
| Scene | The Core view and phone rows introduce app choice without demonstrating those apps. |
| Issue | Product names are valid software identities, not companion nicknames. |
| Recommendation | Keep the choices, three control rows and installation disclosure. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/05-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/05-mobile.jpg>) |

### 06 · Tamarind answers from the desk

`ftue-hello` · **Revise**

**Current caption:** Wilfred greets the agent he named Tamarind. The answer comes from the Core on the desk beside him.

**Agent dialogue (current source):** Good morning, Wilfred. Tamarind here. Where shall we start?

| Current detail | Copy |
| --- | --- |
| Before | Every reminder and every reply was typed by Wilfred himself, between one client call and the next. |
| After | Tamarind runs in its own sandbox on the Core. Wilfred names the chores, and Tamarind prepares them for him to approve. |
| Steps | Pick OpenClaw in the Companion Hub store → Give the agent a name → Say hello and name the first chore |
| Fact | OpenClaw is an agent with its own browser, running in its own sandbox on your Core. |

| Check | Assessment |
| --- | --- |
| Character | Wilfred choosing the first chore fits; naming a digital personality is unnecessary. |
| App | OpenClaw browser/sandbox functionality fits, with actual access and model setup untested. |
| Scene | The visible Core desk supports the greeting. More visibly repeats the identity; its name-setting step is hidden source copy. |
| Issue | The title, body, speech and detail fields establish a named persona. |
| Recommendation | Use a neutral task greeting, replace the name-setting step with choosing a bounded chore, and preserve Wilfred's approval. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/06-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/06-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/06-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/06-mobile-more.jpg>) |

### 07 · Wilfred checks the lease summary

`study-summary` · **Revise**

**Current caption:** Tamarind drafts a summary from the lease folder Wilfred connected to Companion Memory. Wilfred checks each point against the original lease.

**Agent dialogue (current source):** Here is the summary. Please check it against the lease before you rely on it.

| Current detail | Copy |
| --- | --- |
| Before | A new lease meant reading every page before Wilfred could judge what it said. |
| After | Tamarind drafts a summary on the Core from the folder in Companion Memory. Wilfred reads the lease itself and corrects the draft. |
| Steps | Connect the lease folder to Companion Memory → Ask Tamarind for a first-pass summary → Check each point against the lease |
| Fact | Companion Memory gives OpenClaw and Hermes individual context from what you connect, and nothing is connected by default. |

| Check | Assessment |
| --- | --- |
| Character | A first-pass summary checked against the original fits Wilfred's established legal work. |
| App | Companion Memory provides connected context; folder permissions and chosen inference backend remain Verify. |
| Scene | The Core and study are clearly visible. The expanded desktop image shows the original-document check. |
| Issue | The agent name persists; the author's Nextcloud-only note does not describe this Memory-fed task. |
| Recommendation | Remove identity language, retain the connected lease and point-by-point check, and scope any local-processing claim. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/07-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/07-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/07-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/07-mobile-more.jpg>) |

### 08 · Two clients, two folders

`study-folders` · **Revise**

**Current caption:** When the firm's shared drive closed, Wilfred kept his two clients' folders in Nextcloud. Tamarind files the scanned letters, and Wilfred checks each one.

| Current detail | Copy |
| --- | --- |
| Before | Wilfred's client folders lived in a OneDrive the firm ran, and the drive closed when he retired. |
| After | Nextcloud keeps one folder per client on the Core. Tamarind files each scanned letter, and Wilfred opens it before it stays. |
| Steps | Create a folder for each client → Tell Tamarind which letters to file → Check each filed letter |
| Fact | Nextcloud keeps your files, calendar and contacts on your own Core, synced to your devices. |

| Check | Assessment |
| --- | --- |
| Character | Two client folders and checking filed letters fit the limited continuing practice. |
| App | Nextcloud storage plus authorized OpenClaw browser filing is plausible; session/access remain unverified. |
| Scene | The study/ladder-shelf view is suitable; filing need not be animated. |
| Issue | Named-agent prose remains in caption and details. This is not proof of an automatic native integration. |
| Recommendation | Use neutral operational wording and keep the supplied-letter instruction and Wilfred's check. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/08-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/08-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/08-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/08-mobile-more.jpg>) |

### 09 · A backup on the study shelf

`study-backup` · **Verify**

**Current caption:** Duplicati encrypts the client folders before copying them to a local USB drive. Wilfred keeps the drive on the study shelf.

| Current detail | Copy |
| --- | --- |
| Before | Wilfred's client folders were copied to Carbonite, and the copy sat out of his sight. |
| After | Duplicati encrypts the folders and copies them to a local USB drive. Wilfred keeps the drive on the Study shelf. |
| Steps | Choose the client folders → Pick the USB drive as the destination → Look at the drive each Friday |
| Fact | Duplicati backs up your files with encryption before they leave your Core. |

| Check | Assessment |
| --- | --- |
| Character | Keeping a client backup and checking a restore are relevant to Wilfred's work. |
| App | Duplicati supports the task, but source access, destination and encrypted job are not preconfigured by this package. |
| Scene | The study shelf is visible in main and expanded views; the narrated USB drive need not be modeled. |
| Issue | Completed-backup wording exceeds the available setup evidence; looking at the drive is an inadequate hidden check. |
| Recommendation | Scope the configured job and replace the hidden check with completion/restore review. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/09-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/09-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/09-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/09-mobile-more.jpg>) |

### 10 · One more chapter for Petra

`kids-reader` · **Verify**

**Current caption:** Petra used Apple Books on one tablet. Now she opens a book from the family’s Core in Koodo Reader and turns on read-aloud.

| Current detail | Copy |
| --- | --- |
| Before | Petra's picture books lived in Apple Books, on one tablet. |
| After | Koodo Reader opens the family's own ebooks in a browser, with notes, highlights and read-aloud. The library sits on the Core. |
| Steps | Open Koodo Reader in a browser → Pick the book → Turn on read-aloud |
| Fact | Koodo Reader reads ebooks in your browser, with notes, highlights and text-to-speech, and your library lives on your Core. |

| Check | Assessment |
| --- | --- |
| Character | Family-owned ebooks and read-aloud fit Petra, nine. |
| App | Koodo supports both; the actual library data-source route and selected voice need verification. |
| Scene | Both sheets show the child's desk. Mobile More visibly states Core storage but demonstrates no reader operation. |
| Issue | The server-library and speech route are not established by the tour. |
| Recommendation | Keep the reading payoff with a concise connected-library/voice qualification. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/10-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/10-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/10-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/10-mobile-more.jpg>) |

### 11 · Petra cuts out a cough

`kids-record` · **Verify**

**Current caption:** Petra records her own story on the tablet. She trims the cough at the start in AudioMass and saves the edited file to her folder on the Core.

| Current detail | Copy |
| --- | --- |
| Before | Petra's first recordings were TwistedWave files on Wilfred's old laptop. |
| After | AudioMass opens in a browser tab served from the Core. Petra cuts, fades and exports, and the file goes where she chooses. |
| Steps | Open the recording in AudioMass → Cut the cough at the start → Export to her folder on the Core |
| Fact | AudioMass edits audio in a browser tab: cut, fade, normalise and export. |

| Check | Assessment |
| --- | --- |
| Character | Editing a cough from her own story is a modest creative task for Petra. |
| App | Browser cutting/export fits AudioMass. Saving that export into a Core folder needs an available manual destination. |
| Scene | The desk and books suit recording/editing; no microphone or tablet prop is required. |
| Issue | Visible More already scopes export to a chosen location; the caption and hidden step specify an unverified Core handoff. |
| Recommendation | Clarify export then saving to the chosen folder, without inventing an integration. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/11-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/11-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/11-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/11-mobile-more.jpg>) |

### 12 · Anwen adds to Wilfred’s outline

`dining-merge` · **Keep**

**Current caption:** At the round table, Wilfred outlines his law society talk in CryptPad. Anwen reads along on her tablet and adds a line to the same document.

| Current detail | Copy |
| --- | --- |
| Before | Wilfred drafted talks in Microsoft Office and emailed the file back and forth for comments. |
| After | CryptPad keeps one pad on the Core that both of them write in, so the outline has a single copy. |
| Steps | Start a pad for the talk → Write the outline in it → Share the pad with Anwen on the home Wi-Fi |
| Fact | CryptPad lets you write, draw and plan together. |

| Check | Assessment |
| --- | --- |
| Character | Wilfred's talk and Anwen's contribution are a warm, credible shared writing task. |
| App | CryptPad supports a shared document. The single working outline does not promise an absence of all backup copies. |
| Scene | The round table and terrace-facing dining space match both sheets and the plan. |
| Issue | Caption, before/after, steps and fact are coherent; ordinary authenticated document sharing is assumed, not tested. |
| Recommendation | Keep the collaborative outline and existing Microsoft Office mapping. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/12-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/12-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/12-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/12-mobile-more.jpg>) |

### 13 · Wilfred passes the tablet

`dining-sign` · **Keep**

**Current caption:** Wilfred opens the engagement letter in Docuseal and passes his tablet across the round table. His client signs, then Wilfred files her copy.

| Current detail | Copy |
| --- | --- |
| Before | Engagement letters went out through DocuSign, and the signed copy came back to an inbox. |
| After | Docuseal fills and signs the PDF on the Core. The client signs on Wilfred's tablet in the room, and the file joins her folder. |
| Steps | Open the engagement letter in Docuseal → Hand the tablet across the table → File the signed copy |
| Fact | Docuseal fills and signs PDF forms on any device, from your own Core. |

| Check | Assessment |
| --- | --- |
| Character | An in-room client signing a prepared engagement letter fits the established work. |
| App | DocuSeal PDF signing fits; Wilfred manually filing the copy is already explicit. |
| Scene | The round dining table supports passing a tablet to an offscreen client. |
| Issue | No binding/legal-validity guarantee or paid kiosk feature is asserted; no automatic folder integration need be inferred. |
| Recommendation | Retain the prepared document, client signature and human filing. Keep legal claims bounded. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/13-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/13-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/13-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/13-mobile-more.jpg>) |

### 14 · A password to share once

`living-note` · **Keep**

**Current caption:** Wilfred makes a one-time link in Cryptgeon and passes his tablet to his client. She reads the password. The link expires after that one use.

| Current detail | Copy |
| --- | --- |
| Before | Wilfred used Privnote for one-time notes. |
| After | Cryptgeon makes the one-time note on the Core. Wilfred hands the tablet across the table, and the note destroys itself after it is read. |
| Steps | Write the password into Cryptgeon → Hold the tablet out to the client once → Let the note destroy itself |
| Fact | Cryptgeon sends a note or file as a one-time link that destroys itself after it is read. |

| Check | Assessment |
| --- | --- |
| Character | A separate one-time password handoff is plausible client work. |
| App | Cryptgeon supports a one-read note; it is not presented as preventing the recipient copying a password. |
| Scene | The sofa/table room is suitable for an in-person handoff, without a rendered client. |
| Issue | The functional one-read premise is coherent across caption, details and cut. |
| Recommendation | Keep the limited one-time-link wording; do not enlarge it into universal secrecy. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/14-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/14-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/14-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/14-mobile-more.jpg>) |

### 15 · Petra writes the family quiz

`living-quiz` · **Keep**

**Current caption:** Petra types the questions for the family quiz into Razzia. Wilfred and Anwen answer from the sofa, and Wilfred gets one wrong on purpose.

| Current detail | Copy |
| --- | --- |
| Before | Quiz night meant questions on scraps of paper and a pencil for the score. |
| After | Razzia runs the quiz from the Core. Petra types the questions, and the grandparents answer on their own screens. |
| Steps | Open Razzia in a browser tab → Type the questions → Start the quiz for the family |
| Fact | Razzia runs a quiz night for a small group on your own Core. |

| Check | Assessment |
| --- | --- |
| Character | Petra writing questions and Wilfred deliberately getting one wrong feels affectionate and age-appropriate. |
| App | Razzia's small-group manager/player model suits this family quiz. |
| Scene | The sofa is visible; grandparents answering on their own screens can be narrated. |
| Issue | The authored details are coherent. Manager credentials and prepared questions are ordinary setup assumptions, not demonstrated operation. |
| Recommendation | Keep the playfulness and simple quiz sequence; no invented age restriction is needed. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/15-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/15-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/15-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/15-mobile-more.jpg>) |

### 16 · A fox by the planters

`living-dns` · **Verify**

**Current caption:** Over morning tea, the family watches a clip from the terrace camera. Frigate saved it on the Core. A fox noses around the planters.

| Current detail | Copy |
| --- | --- |
| Before | The terrace had no camera of its own, and the fox was known only by what it left in the planters. |
| After | Frigate stores the clips on the Core and tags the ones where something moved, so Anwen can watch the fox in the morning. |
| Steps | Point Frigate at the terrace camera → Let it keep a clip when something moves → Watch the morning's clips over tea |
| Fact | Frigate is a local video recorder with object detection for your IP cameras. |

| Check | Assessment |
| --- | --- |
| Character | Watching the terrace clip together fits a shared morning moment. |
| App | Frigate can record compatible IP-camera footage; actual camera, stream and recording settings are untested. |
| Scene | The TV is visible. The fox is narrated recorded content, not a missing live animal prop. |
| Issue | The source already discloses that cameras are not included. Nothing promises a fox-specific AI detector. |
| Recommendation | Retain the disclosure and human viewing; verify the configured camera/recording route before claiming operation. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/16-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/16-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/16-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/16-mobile-more.jpg>) |

### 17 · Anwen maps the family’s flights

`living-listen` · **Keep**

**Current caption:** By the fireplace, Anwen adds the autumn flight to Wales in AirTrail. She opens the map to see it alongside earlier flights.

| Current detail | Copy |
| --- | --- |
| Before | The family's flights were scattered across booking emails and one old Flighty account. |
| After | AirTrail keeps the flight log as data on the Core, with every trip drawn on a world map. |
| Steps | Add the flight with its date → Open the world map → Look back at the trips before it |
| Fact | AirTrail logs your flights and shows your whole travel history on a world map. |

| Check | Assessment |
| --- | --- |
| Character | Anwen logging the established autumn flight and earlier trips is a personal planning task. |
| App | AirTrail is a flight-history/map log; the copy does not promise Flighty-style live alerts. |
| Scene | The fireplace is visible in both formats. |
| Issue | Caption and all detail fields stay within the history task. Wales is an existing destination, not evidence of cultural biography. |
| Recommendation | Keep the manual log and map payoff. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/17-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/17-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/17-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/17-mobile-more.jpg>) |

### 18 · Petra’s school trip photo

`living-pair` · **Keep**

**Current caption:** The family uses PairDrop to send a school trip photo from Anwen’s phone to Wilfred’s tablet. Both devices are on the home Wi-Fi.

| Current detail | Copy |
| --- | --- |
| Before | Photos moved between the family's devices with AirDrop, one device at a time. |
| After | PairDrop sends files between phones, tablets and laptops on the same Wi-Fi, in a browser tab on each. |
| Steps | Open PairDrop on both devices → Pick the photo → Send it to the other device |
| Fact | PairDrop sends files between phones and laptops on the same Wi-Fi. |

| Check | Assessment |
| --- | --- |
| Character | A family sharing Petra's trip photo is a sensible collective action. |
| App | PairDrop fits a browser-to-browser transfer between devices on home Wi-Fi. |
| Scene | The shared living-room view suits the exchange; phones and transfer animation are not required. |
| Issue | The family is the stated doer. Legacy shared narration is not an attribution error. |
| Recommendation | Keep the direct device transfer; do not imply it automatically archives the photo on the Core. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/18-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/18-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/18-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/18-mobile-more.jpg>) |

### 19 · One list for the whole week

`kitchen-list` · **Keep**

**Current caption:** Anwen plans the week's dinners in KitchenOwl. Wilfred and Petra add to the same shopping list from the sofa.

| Current detail | Copy |
| --- | --- |
| Before | The week's dinners lived in Anwen's head and on the backs of envelopes. |
| After | KitchenOwl keeps the grocery list, the recipes and the week's meals on the Core. Everyone in the flat adds to the one list. |
| Steps | Plan the week's dinners → Add what the pantry lacks → Let the others add to the list |
| Fact | KitchenOwl is a shared grocery list, recipe book, meal planner and expense tracker for the household. |

| Check | Assessment |
| --- | --- |
| Character | Anwen planning meals while Wilfred and Petra add items gives everyone a natural role. |
| App | KitchenOwl matches shared groceries, recipes and meals. |
| Scene | The counter and adjoining living area support the described task. |
| Issue | Caption, before/after, steps and fact agree; shared household access is assumed rather than tested. |
| Recommendation | Keep the concrete dinner-planning motivation and family contributions. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/19-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/19-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/19-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/19-mobile-more.jpg>) |

### 20 · What can Anwen make with rhubarb?

`kitchen-recipes` · **Verify**

**Current caption:** Anwen links recipes to ingredients in her Logseq notebook. At the range, she searches for rhubarb and finds her pudding recipes.

| Current detail | Copy |
| --- | --- |
| Before | Anwen's recipes were scattered across a Notion page, a few texts and a card box. |
| After | Logseq writes each recipe as a Markdown page on the Core, with links between the pages and a daily journal. |
| Steps | Start a page for the stew → Link the ingredients on the page → Search an ingredient to find the dishes |
| Fact | Logseq lets you write notes and a daily journal in plain Markdown files. |

| Check | Assessment |
| --- | --- |
| Character | Anwen's linked ingredient notes and pudding search fit her cooking interest. |
| App | Logseq fits linked recipe notes; its precise graph type and Core file path are unverified. |
| Scene | The range is visible, including the full mobile More frame. No rhubarb or tablet prop needs adding. |
| Issue | The visible after text guarantees a Markdown page on the Core; the short caption makes no such storage guarantee. |
| Recommendation | Keep the rhubarb search and scope the stronger storage statement in details/profile. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/20-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/20-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/20-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/20-mobile-more.jpg>) |

### 21 · Fenugreek drafts the invitation

`kitchen-text` · **Revise**

**Current caption:** Fenugreek drafts a message inviting the neighbours to Saturday's plant swap on the terrace. Anwen reads it, changes a word and sends it herself.

**Agent dialogue (current source):** Here is a draft for the neighbours. Please read it before you send it.

| Current detail | Copy |
| --- | --- |
| Before | Every invitation was typed out by hand on Anwen's phone. |
| After | Fenugreek runs in a sandbox on the Core and replies through the messaging app Anwen picked. Those messages travel through that chat service. |
| Steps | Ask Fenugreek for a draft → Read it and change a word → Send it herself |
| Fact | Hermes runs in its own sandbox on your Core and talks to you through the messaging platform you pick. |

| Check | Assessment |
| --- | --- |
| Character | Anwen reviewing, changing a word and sending her plant-swap invitation is the right human purpose. |
| App | Hermes drafting fits; the existing chosen-chat-service transit qualification is meaningful. |
| Scene | The kitchen counter supports message drafting without a rendered chat app. |
| Issue | The title, body and detail fields retain the agent nickname. |
| Recommendation | Use Anwen's supplied invitation details and neutral draft wording; retain her edit/send decision and chat-transit disclosure. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/21-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/21-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/21-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/21-mobile-more.jpg>) |

### 22 · The school run joins the calendar

`kitchen-schedule` · **Verify**

**Current caption:** Anwen puts the school run, the dentist and the plant swap on one calendar in Baikal. Wilfred's phone shows the same week.

| Current detail | Copy |
| --- | --- |
| Before | Anwen kept the family's dates in Google Calendar and copied them to Wilfred by hand. |
| After | Baikal is a small CalDAV and CardDAV server on the Core. The phones read the one family calendar from it. |
| Steps | Add the Core's calendar to each phone → Enter the school run and the dentist → Let Wilfred's phone read the same week |
| Fact | Baikal is a small CalDAV and CardDAV server for your calendars and contacts. |

| Check | Assessment |
| --- | --- |
| Character | School run, dentist and plant-swap dates are plausible family coordination. |
| App | Baikal is a server; visible More correctly says this and hidden steps already connect the phones. |
| Scene | The fridge is visible. A calendar or phone need not appear physically. |
| Issue | The caption blurs server and calendar client; actual phone connections are untested. |
| Recommendation | Describe entering dates in the calendar app synced through Baikal, preserving the existing client explanation. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/22-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/22-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/22-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/22-mobile-more.jpg>) |

### 23 · The kitchen password note comes down

`kitchen-receipt` · **Verify**

**Current caption:** The family moves the Wi-Fi password and energy account details into VaultWarden on the Core. The handwritten note by the fridge comes down.

| Current detail | Copy |
| --- | --- |
| Before | The passwords lived on a note by the fridge and in a LastPass account that only Wilfred understood. |
| After | VaultWarden keeps each password in a vault on the Core, and Wilfred and Anwen both open it from their phones. |
| Steps | Move each password into the vault → Add the vault to both phones → Take the note off the fridge |
| Fact | VaultWarden stores every password in a vault you host. |

| Check | Assessment |
| --- | --- |
| Character | Sharing household Wi-Fi/account entries and removing the handwritten note is relevant to both grandparents. |
| App | VaultWarden serves compatible clients; deliberate sharing and server connection must be configured. |
| Scene | The counter/fridge context fits; absence of the historical paper note is not a defect. |
| Issue | Visible More has both phones opening a vault but does not explain which entries are intentionally shared. |
| Recommendation | Specify the shared household collection/entries and compatible connected clients without sharing a master password. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/23-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/23-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/23-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/23-mobile-more.jpg>) |

### 24 · Three springs in the herb garden

`terrace-seasons` · **Keep**

**Current caption:** Each April, Anwen takes a picture of the same patch of thyme. She compares three years of growth in LibrePhotos albums organised by date.

| Current detail | Copy |
| --- | --- |
| Before | The planter's pictures were in iCloud Photos, mixed with everything else on Anwen's phone. |
| After | LibrePhotos keeps the photos on the Core and builds albums by date and place. Anwen opens the April album and finds all three years side by side. |
| Steps | Add the photos to LibrePhotos → Open the album sorted by date → Compare the thyme year by year |
| Fact | LibrePhotos finds photos by face, object and place, with albums built by date and location. |

| Check | Assessment |
| --- | --- |
| Character | Anwen's repeated thyme photographs fit her terrace care and a three-spring family record. |
| App | LibrePhotos supports imported photos and date-based browsing/albums; no automatic plant identification is claimed. |
| Scene | Planted beds and terrace are visible, including mobile More. The image need not identify a botanically exact thyme model. |
| Issue | The caption is sound. The April album can be a selected cross-year collection, rather than an automatically inferred annual comparison. |
| Recommendation | Keep the three-year comparison; describe choosing the April photos if clarifying the album, without inventing automation. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/24-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/24-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/24-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/24-mobile-more.jpg>) |

### 25 · Sunday lunch on the terrace

`terrace-music` · **Keep**

**Current caption:** Anwen picks songs from her own collection for Sunday lunch. On the terrace, she opens a browser and streams them from the Core with mStream.

| Current detail | Copy |
| --- | --- |
| Before | Anwen's playlists were built in Apple Music, apart from the songs she already owned. |
| After | mStream plays the music files on the Core in a browser on the terrace. The playlists are made from her own files. |
| Steps | Point mStream at the music folder → Make a playlist for Sunday lunch → Play it in a browser on the terrace |
| Fact | mStream streams your own music from your Core to a browser or an app. |

| Check | Assessment |
| --- | --- |
| Character | Anwen choosing songs for Sunday lunch fits hosting and family time. |
| App | mStream fits streaming her own files. The details explicitly retain owned files rather than migrating Apple Music's licensed catalog. |
| Scene | The patio/terrace setting fits listening; a speaker demo is unnecessary. |
| Issue | Caption and all detail fields are coherent, assuming a prepared accessible library. |
| Recommendation | Keep the owned-collection boundary and lunch payoff. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/25-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/25-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/25-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/25-mobile-more.jpg>) |

### 26 · Whose turn to water the pots?

`terrace-rota` · **Verify**

**Current caption:** Anwen checks the rota in Donetick. After watering the pots, Wilfred taps the tag on the can with his phone to mark the job done.

| Current detail | Copy |
| --- | --- |
| Before | Anwen's chores were in Tody, and the terrace jobs lived on a chart nobody updated. |
| After | Donetick assigns each job and its turn on the Core, and a tag on the can marks it done. |
| Steps | Add the terrace jobs and who has them → Stick a tag on the watering can → Tap it to mark the job done |
| Fact | Donetick assigns and tracks household chores and recurring tasks, with NFC tag completion. |

| Check | Assessment |
| --- | --- |
| Character | Anwen checking the rota and Wilfred marking his watering complete make sensible shared work. |
| App | Donetick supports assignment and configured NFC completion; actual tag/phone/access remain unverified. |
| Scene | The planter is visible in the full mobile More image. A narrated watering can may be offscreen. |
| Issue | The hidden stick-a-tag step omits configuring the task action; the image demonstrates no scan. |
| Recommendation | Qualify the configured task tag/compatible phone or retain manual completion until verified. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/26-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/26-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/26-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/26-mobile-more.jpg>) |

### 27 · Wilfred plans for the boiler service

`terrace-sources` · **Keep**

**Current caption:** On the terrace bench, Wilfred checks when the boiler service and water bill are due. He uses monetr on the Core to budget for both.

| Current detail | Copy |
| --- | --- |
| Before | The household bills were tracked in YNAB, and the plan lived in that account. |
| After | monetr plans around the recurring bills on the Core, setting money aside for each due date. |
| Steps | Add the boiler service and the water bill → Set the money aside each month → Check the plan before a bill falls due |
| Fact | monetr budgets around recurring expenses by setting money aside for upcoming bills and goals. |

| Check | Assessment |
| --- | --- |
| Character | Wilfred planning boiler and water-bill costs is ordinary household budgeting. |
| App | monetr fits recurring-bill budgeting and allocating money; no bank transfer, bill payment or guaranteed saving is asserted. |
| Scene | The terrace bench is visible and matches the baked anchor. |
| Issue | Setting money aside is ordinary budgeting language. It should not be read as an automatic movement of bank funds. |
| Recommendation | Keep the due-date check and budget allocation with the existing YNAB mapping. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/27-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/27-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/27-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/27-mobile-more.jpg>) |

### 28 · Petra sketches next year’s garden

`terrace-sketch` · **Keep**

**Current caption:** Petra draws the beds and paths on an Excalidraw whiteboard. Anwen adds the herbs she wants to grow beside the terrace.

| Current detail | Copy |
| --- | --- |
| Before | Petra's first sketches were Miro boards, one for each idea. |
| After | Excalidraw is a whiteboard with a hand-drawn look. It runs on the Core, so it opens in a browser tab anywhere in the flat. |
| Steps | Open Excalidraw in a browser tab → Draw the planters and the paths → Add the herbs Anwen picks |
| Fact | Excalidraw is a whiteboard with a hand-drawn look, for sketching ideas together. |

| Check | Assessment |
| --- | --- |
| Character | Petra drawing beds and Anwen adding herb ideas form a plausible joint creative task. |
| App | Excalidraw fits simple freehand planning. Sequential use of one board does not require an invented integration. |
| Scene | The inspected desktop frame shows beds, path, terrace and boundary hedge. The camera outside the hedge does not mean the fictional task happens in the street. |
| Issue | All detail fields fit a browser whiteboard; anywhere in the flat is local reach, not a remote-access guarantee. |
| Recommendation | Keep the sketch and shared herb choices without adding a physical drawing board. |

| Layout | Before opening More | After opening More |
| --- | --- | --- |
| Desktop | ![desktop before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/28-desktop.jpg>) | ![desktop after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/28-desktop-more.jpg>) |
| Mobile | ![mobile before details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/28-mobile.jpg>) | ![mobile after details](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/28-mobile-more.jpg>) |

### 29 · From the study to the terrace

`outro-street` · **Keep**

**Current caption:** Wilfred’s talk, Petra’s books and three springs of garden pictures all share the Companion Core in the study.

| Check | Assessment |
| --- | --- |
| Character | The named family recap joins Wilfred's talk, Petra's reading and Anwen's garden record warmly. |
| App | The shared Core summary is consistent once the reading-library route is scoped. |
| Scene | The full desktop image shows the flat and terrace; no people need rendering. |
| Issue | No household-doer or generic phase-header defect exists. This beat is distinct from the separate closing CTA text. |
| Recommendation | Keep the family recap; align only any inherited storage wording with the verified library premise. |

| Desktop caption view | Mobile caption view |
| --- | --- |
| ![Desktop scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/29-desktop.jpg>) | ![Mobile scene](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/screenshots/penhallow/29-mobile.jpg>) |

## Closing review

**Current closing:** Your letters, recipes and family photographs can sit on a Companion Core at home. Browse the Companion Hub store and pick your first apps.

**Revise:** The authored Hub-store invitation points elsewhere than the fixed See Companion Core /core CTA. The exterior outro itself is a sound family recap.

**Recommendation:** Retain the letters/recipes/photographs payoff and invite visitors to see the Companion Core. Preserve the CTA label/URL and let the engine append its signoff.

## Ten derived scene-video scripts

These are current plans cut from the tour. They are not ten newly rendered, independently voiced UnCloud episodes. Their issues generally inherit the source-stop issues. A short intentional excerpt is distinguished from a contradiction.

### 01 · One more chapter for Petra

`penhallow-scene-01-kids-reader` · 15.87 s · **Verify**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kids-reader | Petra used Apple Books on one tablet. Now she opens a book from the family’s Core in Koodo Reader and turns on read-aloud. | Koodo Reader, alternative to Apple Books | — |

**Issue:** The exact Koodo caption inherits the Core-library and read-aloud route; its part has no added note.

**Recommendation:** Scope the connected library and chosen reading voice without changing the desk scene or Apple Books mapping.

### 02 · Anwen adds to Wilfred’s outline

`penhallow-scene-02-dining-merge` · 17.07 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| dining-merge | At the round table, Wilfred outlines his law society talk in CryptPad. Anwen reads along on her tablet and adds a line to the same document. | CryptPad, alternative to Microsoft Office | — |

**Issue:** The complete shared-outline caption fits the round table and both adults; no hidden detail claim is imported.

**Recommendation:** Keep the CryptPad collaboration, exact comparison and Download end card.

### 03 · What can Anwen make with rhubarb?

`penhallow-scene-03-kitchen-recipes` · 15.07 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kitchen-recipes | Anwen links recipes to ingredients in her Logseq notebook. At the range, she searches for rhubarb and finds her pudding recipes. | Logseq, alternative to Notion | — |

**Issue:** The actual recipe-search caption makes no Markdown-on-Core guarantee; that concern belongs to the full-tour detail.

**Recommendation:** Keep Anwen's linked recipes and rhubarb search with the current comparison and Core end card.

### 04 · Three springs in the herb garden

`penhallow-scene-04-terrace-seasons` · 16.27 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| terrace-seasons | Each April, Anwen takes a picture of the same patch of thyme. She compares three years of growth in LibrePhotos albums organised by date. | LibrePhotos, alternative to iCloud Photos | — |

**Issue:** The caption compares three years of thyme photos in date-organized albums. It does not promise automatic cross-year plant recognition.

**Recommendation:** Keep the prepared photo comparison and Download end card.

### 05 · Wilfred checks the lease summary

`penhallow-scene-05-study-summary` · 15.07 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| study-summary | Tamarind drafts a summary from the lease folder Wilfred connected to Companion Memory. Wilfred checks each point against the original lease. | Companion Memory | — |

**Issue:** The caption names the agent. The connected lease and original-document check are already present; model/context access remains unverified.

**Recommendation:** Remove the nickname, retain Wilfred's original-lease check and scope any local-processing wording.

### 06 · Two clients, two folders

`penhallow-scene-06-study-folders` · 16.27 s · **Revise**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| study-folders | When the firm's shared drive closed, Wilfred kept his two clients' folders in Nextcloud. Tamarind files the scanned letters, and Wilfred checks each one. | Nextcloud, alternative to OneDrive | — |

**Issue:** The caption names the filing agent; the actual browser session/access is not demonstrated.

**Recommendation:** Use neutral approved filing language and preserve the two folders and Wilfred's check.

### 07 · A backup on the study shelf

`penhallow-scene-07-study-backup` · 15.07 s · **Verify**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| study-backup | Duplicati encrypts the client folders before copying them to a local USB drive. Wilfred keeps the drive on the study shelf. | Duplicati, alternative to Carbonite | — |

**Issue:** The exact caption states a completed encrypted USB backup without the missing source/destination job qualification.

**Recommendation:** Scope the configured job; do not imply the shelf image proves an encrypted recoverable backup.

### 08 · Petra cuts out a cough

`penhallow-scene-08-kids-record` · 17.87 s · **Verify**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| kids-record | Petra records her own story on the tablet. She trims the cough at the start in AudioMass and saves the edited file to her folder on the Core. | AudioMass, alternative to TwistedWave | — |

**Issue:** The exact caption names a Core folder as the export destination; the tablet handoff is not established.

**Recommendation:** Keep the cough edit and clarify export followed by saving through the available Core-folder route.

### 09 · Wilfred passes the tablet

`penhallow-scene-09-dining-sign` · 15.87 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| dining-sign | Wilfred opens the engagement letter in Docuseal and passes his tablet across the round table. His client signs, then Wilfred files her copy. | Docuseal, alternative to DocuSign | — |

**Issue:** The complete caption describes a prepared in-room PDF signature and Wilfred manually filing the copy.

**Recommendation:** Keep the signature task; add no binding guarantee, paid-kiosk premise or automatic folder integration.

### 10 · A password to share once

`penhallow-scene-10-living-note` · 16.67 s · **Keep**

| Source stop | Current caption | App labels | On-card note |
| --- | --- | --- | --- |
| living-note | Wilfred makes a one-time link in Cryptgeon and passes his tablet to his client. She reads the password. The link expires after that one use. | Cryptgeon, alternative to Privnote | — |

**Issue:** The caption limits the task to one-read password sharing with an in-room client.

**Recommendation:** Keep the one-time-link claim without adding uncopyability or broad privacy promises.

## Character ads

### Wilfred · penhallow-wilfred

**Current hook:** Anwen adds to Wilfred’s outline

**Current captions:** At the round table, Wilfred outlines his law society talk in CryptPad. Anwen reads along on her tablet and adds a line to the same document.

**Keep:** The exact ad uses the complete CryptPad outline caption, existing comparison chips and Core CTA. It includes no named-agent, local-inference, signing or backup assertion.

**Recommendation:** Keep the shared outline and Anwen's contribution. Treat the estimated script/poses as a plan, not a verified voiced master.

### Anwen · penhallow-anwen

**Current hook:** What can Anwen make with rhubarb?

**Current captions:** Anwen links recipes to ingredients in her Logseq notebook. At the range, she searches for rhubarb and finds her pudding recipes.

**Keep:** The exact ad uses the linked-recipe/rhubarb caption. The full tour's stronger Markdown-on-Core detail is not spoken or shown in this ad plan.

**Recommendation:** Keep the recipe search and Notion mapping. Do not propagate the unverified detail storage guarantee into regeneration.

### Petra · penhallow-petra

**Current hook:** One more chapter for Petra

**Current captions:** Petra used Apple Books on one tablet. Now she opens a book from the family’s Core in Koodo Reader and turns on read-aloud.

**Verify:** The exact ad inherits the Core-library/read-aloud premise; library data-source connection and device/voice remain unverified. It contains no detail panel qualification.

**Recommendation:** Reuse the scoped reader caption/note after the library route is clarified. Keep the reading task, existing apps and CTA.

## Short-film selection

**Revise:** The actual selection is eight parts: power, Wi-Fi join, greeting, reading, shared outline, recipe search, garden photos and the exterior recap. The estimated part plan is 81.15 seconds before end-card handling. Its greeting names the agent and the reading part inherits the unverified Core-library route. The stronger Logseq More storage claim is absent from film narration. Existing selected bodies/speech plus closing and engine signoff total approximately 204 whitespace-counted words.

**Recommendation:** Keep the selection and spatial route. Remove the self-naming greeting, scope the connected reading library, and align the closing with the Core CTA. Preserve human warmth and keep final spoken copy within 215 words, preferably about 205. Timing and audiovisual approval belong to the parent's later regeneration.

| Selected stop | Current caption |
| --- | --- |
| ftue-plug-in | Wilfred plugs in the Core at his desk. Petra presses the button. The Core wakes and opens its own Wi-Fi network. |
| ftue-join | Anwen joins the Core's own network from her phone's Wi-Fi settings. Then she picks the home network. |
| ftue-hello | Wilfred greets the agent he named Tamarind. The answer comes from the Core on the desk beside him. |
| kids-reader | Petra used Apple Books on one tablet. Now she opens a book from the family’s Core in Koodo Reader and turns on read-aloud. |
| dining-merge | At the round table, Wilfred outlines his law society talk in CryptPad. Anwen reads along on her tablet and adds a line to the same document. |
| kitchen-recipes | Anwen links recipes to ingredients in her Logseq notebook. At the range, she searches for rhubarb and finds her pudding recipes. |
| terrace-seasons | Each April, Anwen takes a picture of the same patch of thyme. She compares three years of growth in LibrePhotos albums organised by date. |
| outro-street | Wilfred’s talk, Petra’s books and three springs of garden pictures all share the Companion Core in the study. |

## Recommended next update

- Remove both agent identity/personality fields and all persona prose, including hidden detail steps/fact, profiles, day lines, dialogue and notes; preserve human/product names and stable IDs.
- Keep the supplied lease/letter inputs and human checks. Correct the Nextcloud-only note and scope any local-model claim to the actual chosen backend.
- Clarify configured Duplicati source/USB job, connected Koodo library/voice, AudioMass export/save handoff and Logseq graph destination with concise task-specific wording or notes.
- Keep Baikal's existing server/client explanation, clarify intentional vault sharing and programmed NFC completion, and preserve internet/chat/camera disclosures.
- Align closing copy with the fixed Core CTA and replace the blanket catalog-QA claim with accurate sample-media/review provenance.
- Parent should reconcile the reviewed cost-reference inclusion of the shared Core Hall with the unit-only method; do not turn the historical construction illustration into a property-price or household-income claim.
- After authorized copy changes, parent should regenerate the exact ten cuts, three ads and film timing from current text, carrying actual per-part notes/chips. Preserve scenes, poses, interactions and detail-panel presence.

## Product evidence

- [Duplicati: Using Duplicati from Docker](https://docs.duplicati.com/platform-specific-guides/using-duplicati-from-docker): Host backup sources must be made accessible to the container; persistent application settings are distinct from the files being backed up. It does not establish this household's client-folder access, USB destination, encrypted backup job or successful restore.

- [Koodo Reader: Deploy with Docker](https://koodoreader.com/en/document/deploy-docker): Browser-cache storage is the default for a web-only deployment; an enabled, authenticated data source can store reading data at a server path. The Hub package enables that server and mounts uploads, but its documentation still requires the appropriate route and reader connection.

- [Koodo Reader: Read aloud](https://koodoreader.com/en/document/reading/tts): Read-aloud is supported. System voices are offline; official and custom voices can use online services. The selected device/voice and its availability are unverified; the story need not acquire a paid voice or claim all voices are local.

- [AudioMass: About and export instructions](https://audiomass.co/about.html): Recording, cutting, trimming, fades and export are browser features without a required editing backend. This supports Petra's task, not an automatic write into a Core-hosted folder.

- [Logseq: official repository README](https://github.com/logseq/logseq#readme): Logseq supports linked knowledge management and Markdown/Org workflows; current documentation also distinguishes database graphs. This does not prove the pinned Hub webapp writes Anwen's graph into its server-side /data mount.

- [Donetick: official repository features](https://github.com/donetick/donetick#features): Household task assignment, recurrence and programmed NFC triggers are supported; mobile clients can use a self-hosted server. It does not verify this phone, written tag, reachable completion URL or authentication. Hosted-plan descriptions are not proof of a paid requirement for this packaged task.

## Limits

- Only this audit JSON was written in phase two. Gill source/resolutions remain frozen. Penhallow family, bake, house and plan hashes matched the supplied Batch07 inputs during review; no production files, packages, captures, bakes or manifests were changed.
- All 29 authored stops, cast profiles/jobs/limits, capabilities, day outline, three agent dialogue lines, author notes and closing were read. All 23 detail objects were audited through before/after/steps/fact. assets/story/popup.ts:305 renders only before/after in More; steps/fact findings concern hidden authored/review copy, not text proven visible in screenshots.
- Both full desktop/mobile contact sheets were inspected. Selected full images inspected: 07-desktop-more, 09-desktop-more, 10-mobile-more, 11-desktop-more, 20-mobile-more, 22-mobile-more, 23-desktop-more, 24-mobile-more, 26-mobile-more, 28-desktop and 29-desktop. Other expanded views are indexed capture evidence, not individually claimed visual inspections.
- Penhallow capture coverage records 58 main frames and 46 expanded frames at 1280x720 and 390x844, zero horizontal overflow and no dedicated demo pins. Parent reports successful opening/closing of all More panels. Bounded-card scrolling is expected; initial footer cropping alone is not an accessibility defect. More changes UI text, not props or apps.
- The ten exact derived scene plans and all three current character ads were reviewed with their actual captions, hooks, chips, notes, end cards and film selection. Several cuts are about 15–18 seconds; none is thereby an independently voiced 18-second master. existing-media.json is empty, and the parent found no matching local MP4/WebM. No new videos were rendered or approved.
- Six focused primary sources support the disputed feature/storage boundaries. Package configuration and catalog/media metadata were compared where relevant. No claim is made that every app, installed version, licence, model, phone, browser, server, account or household integration was operated or tested.
- Verify remains for authorized document context/model access, Duplicati source/destination/job/restore, Koodo routing and voice, tablet export destination, Logseq graph location, calendar clients, vault sharing, IP-camera recording and programmed NFC completion. These are not findings that the products cannot perform their supported tasks.
- The reviewed cost-reference.json lists 126.4 m² and includes the roughly 30 m² l1/Core Hall. The house and unit helper identify that as the separate building circulation bay; the private indoor flat rectangles total about 96.4 m². This packet concern was sent to the parent without editing shared data. Upper flat and landing are already excluded. Any parent reconciliation supersedes that reviewed figure; no replacement monetary valuation was invented.
- Existing alternative-to service mappings were assessed only for the depicted tasks. The Hub-app $0 UI badge is not a claim that hardware, storage, online voices, model providers or every optional feature are free. No saving figure, legal enforceability claim, inferred cultural biography or automatic bank payment was introduced.
- Keep is an editorial judgment on the stated premise. Captured cards, resolved anchors and sample app screenshots do not certify geometry, live applications, configured storage, physical props, release readiness or audiovisual performance.

[Desktop contact sheet](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/contact-sheets/penhallow-desktop.jpg>) · [Mobile contact sheet](</home/liam/Desktop/Featured family script review/Archive/Batch 07 before copy update - 2026-12-18/contact-sheets/penhallow-mobile.jpg>)
