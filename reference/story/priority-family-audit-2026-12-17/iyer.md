# Iyer · critical script review · 17 December 2026

[Five-family table](README.md) · [All stop rows](all-stops.csv) · [All video rows](videos.csv)

Current script home: **Villa Mesa Mariposa**. Approved review assignment: **Villa Mesa Mariposa**. 25 tour stops and 10 series scripts reviewed, with their voiceover/post copy and derived cuts.

The 25-stop tour has a convincing family at its centre: Meenakshi reviews translations and client replies, Ravi makes sound packs, Arjun plays and helps his sister, and Kavya contributes through art, reading, shopping and watering. Keep that specificity. The next copy pass should reconcile the frog/RANA tour with the butterfly video, distinguish the generated music sample from a performed or digitised vinyl recording, remove invented agent identities, and narrow the closing storage claim. Several videos introduce a separate family task; give those tasks a named participant and a short bridge when continuing into the tour. The social-entry card intentionally replaces the tour card, so different apps and activities there are not broken links. Iyer remains in its current home.

The verdict concerns the written action, app use and known scene context. Keep means the premise can be retained; it is not a new release, hardware or geometry certification. Revise means a copy change is recommended. Verify identifies a capability, configuration or staging question that this review could not prove.

## People and facts to preserve

| Person | Role / work | Established interests and constraints |
| --- | --- | --- |
| Meenakshi | 45; parent; translator, runs a small agency | See the family’s authored beats. |
| Ravi | 47; parent; sound designer | See the family’s authored beats. |
| Arjun | 15; teen; secondary school | See the family’s authored beats. |
| Kavya | 10; child; primary school | See the family’s authored beats. |

Product names identify real software. Devices and agents should receive no personal names or character traits in the rewritten marketing copy.

## Recommended story thread

**A house with music and words**. Connect Ravi’s own recording, Meenakshi’s language work and the children’s quiz/painting without changing the apps. Keep one animal, translation and owned recording consistent across every version.

## What already works

- Meenakshi checks every translated line and sends replies herself; the software supports her professional judgement.
- Ravi's door-sound delivery and retake planning establish sound-design work without needing a new musician identity.
- Arjun photographing Kavya's art, joining her quiz and clearing the table gives him relationships and responsibilities beyond gaming.
- Kavya's shopping addition, reading sentence and watering note give a ten-year-old small, useful choices rather than adult business responsibilities.
- The current house data explicitly includes a frog picture and a RANA study. Preserve the Immich photograph-of-art story rather than treating older artwork descriptions as current scene truth.
- The tour scopes music to an existing collection, gaming to a browser on home Wi-Fi with a Valve account, and agent replies to checked drafts. Preserve those boundaries.

## Findings and next changes

### iyer-01 · P2 · kids-label; video 02 LibreTranslate; corresponding app-story and post

Confirmed continuity conflict if presented as the same artwork: the tour has Kavya label a frog rana, while the video names Meenakshi and a butterfly poster mariposa. Current room art supports the frog/RANA story; the video insert explicitly draws a butterfly. Both translations can be correct, but the object and participant change without explanation when moving between episode and tour.

**Recommendation:** Keep the existing artwork and video insert. Make the video an explicit follow-up vocabulary exercise: Kavya has labelled her frog rana; Meenakshi helps her check the next word, butterfly/mariposa. Align hook, voiceover and post around that distinction. Do not silently relabel the frog or request an art change.

Evidence: [content/families/iyer.json:777](</home/liam/devel/ci/CI-Virtual-Home/content/families/iyer.json:777>), [content/houses/mesamariposa.json:2882](</home/liam/devel/ci/CI-Virtual-Home/content/houses/mesamariposa.json:2882>), [assets/props/patterns.ts:317](</home/liam/devel/ci/CI-Virtual-Home/assets/props/patterns.ts:317>), [scripts/film/uncloud-series.json:23](</home/liam/devel/ci/CI-Virtual-Home/scripts/film/uncloud-series.json:23>), [scripts/film/mix-uncloud.json:107](</home/liam/devel/ci/CI-Virtual-Home/scripts/film/mix-uncloud.json:107>), [scripts/film/uncloud-posts.json:23](</home/liam/devel/ci/CI-Virtual-Home/scripts/film/uncloud-posts.json:23>), [scripts/film/villa_inserts.py:45](</home/liam/devel/ci/CI-Virtual-Home/scripts/film/villa_inserts.py:45>), [copy/houses/mesamariposa.md:638](</home/liam/devel/ci/CI-Virtual-Home/copy/houses/mesamariposa.md:638>), [assets/story/director.ts:703](</home/liam/devel/ci/CI-Virtual-Home/assets/story/director.ts:703>).

App references: [Official source 1](https://docs.libretranslate.com/guides/supported_languages/).

### iyer-02 · P2 · outro-street and closing

The closing line says a client glossary, a favourite record and Kavya’s painted frog are all stored on the Core. The tour supports digital music and a backed-up photograph, but the nouns blur the physical record/artwork with those digital copies. The sample trim itself has no save-to-Core action.

**Recommendation:** Name the digital things precisely: the glossary, the music collection and a photo of Kavya’s frog. Keep the browser edit as a separate action; do not imply the sample demo transfers vinyl or saves an exported file to the Core.

Evidence: [content/families/iyer.json:509](</home/liam/devel/ci/CI-Virtual-Home/content/families/iyer.json:509>), [content/families/iyer.json:697](</home/liam/devel/ci/CI-Virtual-Home/content/families/iyer.json:697>), [content/families/iyer.json:988](</home/liam/devel/ci/CI-Virtual-Home/content/families/iyer.json:988>), [content/families/iyer.json:994](</home/liam/devel/ci/CI-Virtual-Home/content/families/iyer.json:994>), [assets/story/demo-vinyl.ts:9](</home/liam/devel/ci/CI-Virtual-Home/assets/story/demo-vinyl.ts:9>), [assets/story/demo-vinyl.ts:259](</home/liam/devel/ci/CI-Virtual-Home/assets/story/demo-vinyl.ts:259>), [content/families/iyer.json:1005](</home/liam/devel/ci/CI-Virtual-Home/content/families/iyer.json:1005>), [copy/houses/mesamariposa.md:315](</home/liam/devel/ci/CI-Virtual-Home/copy/houses/mesamariposa.md:315>), [copy/houses/mesamariposa.md:319](</home/liam/devel/ci/CI-Virtual-Home/copy/houses/mesamariposa.md:319>).

App references: [Official source 1](https://audiomass.co/about.html), [Official source 2](https://docs.immich.app/features/mobile-backup/).

### iyer-03 · P2 · Adult companion profiles; ftue-hello; table-reschedule; records-delivery; derived captions

The authored names Clover and Maple and the six personality traits conflict with the requested editorial rule to refer to the agent without an invented identity. This is a recurring copy issue, not a reason to reject unrelated family moments.

**Recommendation:** Use the agent in narration, profile descriptions and dialogue labels; remove the invented personality descriptions from public copy. Retain Hermes as the software name and preserve each adult's checks and manual sending.

Evidence: [content/families/iyer.json:28](</home/liam/devel/ci/CI-Virtual-Home/content/families/iyer.json:28>), [content/families/iyer.json:31](</home/liam/devel/ci/CI-Virtual-Home/content/families/iyer.json:31>), [content/families/iyer.json:50](</home/liam/devel/ci/CI-Virtual-Home/content/families/iyer.json:50>), [content/families/iyer.json:53](</home/liam/devel/ci/CI-Virtual-Home/content/families/iyer.json:53>), [content/families/iyer.json:274](</home/liam/devel/ci/CI-Virtual-Home/content/families/iyer.json:274>), [content/families/iyer.json:395](</home/liam/devel/ci/CI-Virtual-Home/content/families/iyer.json:395>), [content/families/iyer.json:930](</home/liam/devel/ci/CI-Virtual-Home/content/families/iyer.json:930>), [copy/houses/mesamariposa.md:22](</home/liam/devel/ci/CI-Virtual-Home/copy/houses/mesamariposa.md:22>), [copy/houses/mesamariposa.md:34](</home/liam/devel/ci/CI-Virtual-Home/copy/houses/mesamariposa.md:34>), [copy/houses/mesamariposa.md:429](</home/liam/devel/ci/CI-Virtual-Home/copy/houses/mesamariposa.md:429>).

### iyer-04 · P2 · records-trim hero copy; video 06 mStream voiceover/post; music-source language

Ravi is established as a sound designer, not as the pianist heard in the film. That's Ravi playing and his own recording add an unsupported performance credit. The heard phrase is synthesised by recording(), and the same sample supplies the music film effects. Trim the record also blurs a digital edit with the physical record-player prop. A sound designer may play music, but this source does not establish that biography.

**Recommendation:** Describe Ravi trimming a sample recording and later choosing a track from his collection. Replace the performance credit with the established listening/editing role. Treat mStream as an additional music-server example, distinct from the tour's Navidrome scene; do not imply a live vinyl capture or an automatic transfer from AudioMass.

Evidence: [content/families/iyer.json:46](</home/liam/devel/ci/CI-Virtual-Home/content/families/iyer.json:46>), [content/families/iyer.json:855](</home/liam/devel/ci/CI-Virtual-Home/content/families/iyer.json:855>), [assets/story/uncloud.ts:36](</home/liam/devel/ci/CI-Virtual-Home/assets/story/uncloud.ts:36>), [assets/story/demo-vinyl.ts:7](</home/liam/devel/ci/CI-Virtual-Home/assets/story/demo-vinyl.ts:7>), [scripts/film/mix-uncloud.py:264](</home/liam/devel/ci/CI-Virtual-Home/scripts/film/mix-uncloud.py:264>), [scripts/film/mix-uncloud.py:517](</home/liam/devel/ci/CI-Virtual-Home/scripts/film/mix-uncloud.py:517>), [scripts/film/mix-uncloud.json:127](</home/liam/devel/ci/CI-Virtual-Home/scripts/film/mix-uncloud.json:127>), [scripts/film/uncloud-posts.json:27](</home/liam/devel/ci/CI-Virtual-Home/scripts/film/uncloud-posts.json:27>), [scripts/film/villa_inserts.py:117](</home/liam/devel/ci/CI-Virtual-Home/scripts/film/villa_inserts.py:117>), [copy/videos/mesamariposa-06-mstream.md:23](</home/liam/devel/ci/CI-Virtual-Home/copy/videos/mesamariposa-06-mstream.md:23>).

App references: [Official source 1](https://audiomass.co/about.html), [Official source 2](https://github.com/IrosTheBeggar/mStream).

### iyer-05 · P2 · Video 01 AudioMass third step and hero-demo expectations

Export is a real AudioMass capability, but it is not an action in this dedicated hero demo. The implemented controls listen, preview silently, compare trims and reset; there is no export handler. A visitor following this particular third step cannot complete it in the provided interaction.

**Recommendation:** Use a third step such as Compare the trim, matching the existing control. If export remains in descriptive product copy, distinguish the full application's capability from the sample interaction. Do not add an exporter in this copy-only update.

Evidence: [scripts/film/uncloud-series.json:22](</home/liam/devel/ci/CI-Virtual-Home/scripts/film/uncloud-series.json:22>), [copy/videos/mesamariposa-01-audiomass.md:16](</home/liam/devel/ci/CI-Virtual-Home/copy/videos/mesamariposa-01-audiomass.md:16>), [assets/story/demo-vinyl.ts:185](</home/liam/devel/ci/CI-Virtual-Home/assets/story/demo-vinyl.ts:185>), [assets/story/demo-vinyl.ts:295](</home/liam/devel/ci/CI-Virtual-Home/assets/story/demo-vinyl.ts:295>), [assets/story/demo-vinyl.ts:307](</home/liam/devel/ci/CI-Virtual-Home/assets/story/demo-vinyl.ts:307>).

App references: [Official source 1](https://audiomass.co/about.html).

### iyer-06 · P2 · Video 03 HomeHub migration language; transition back to table-clearing

HomeHub genuinely supports chores, so the episode is valid. However, they moved chores from Cozi to HomeHub sounds like the family's single chore system, while the full tour explicitly puts Arjun's table-clearing assignment in Donetick and uses HomeHub for shopping. This is a narrative handoff problem, not a wrong app card.

**Recommendation:** Call HomeHub the board for this supper and name the children's contributions. Replace the sweeping migration claim with this bounded example, leaving Donetick's existing recurring chore story intact. Do not imply shared data or synchronisation between the apps.

Evidence: [content/families/iyer.json:438](</home/liam/devel/ci/CI-Virtual-Home/content/families/iyer.json:438>), [content/families/iyer.json:546](</home/liam/devel/ci/CI-Virtual-Home/content/families/iyer.json:546>), [scripts/film/uncloud-series.json:24](</home/liam/devel/ci/CI-Virtual-Home/scripts/film/uncloud-series.json:24>), [scripts/film/mix-uncloud.json:112](</home/liam/devel/ci/CI-Virtual-Home/scripts/film/mix-uncloud.json:112>), [scripts/film/uncloud-posts.json:24](</home/liam/devel/ci/CI-Virtual-Home/scripts/film/uncloud-posts.json:24>), [scripts/scene-links.mts:19](</home/liam/devel/ci/CI-Virtual-Home/scripts/scene-links.mts:19>), [assets/story/director.ts:697](</home/liam/devel/ci/CI-Virtual-Home/assets/story/director.ts:697>).

App references: [Official source 1](https://github.com/surajverma/homehub), [Official source 2](https://github.com/donetick/donetick).

### iyer-07 · P2 · Video 04 Obsidian

The app and file-format claims fit, but our guest and they replace Kavya's clear reading-journal role with an anonymous family reading list. Guest picks and Desert Bloom are authored episode material, not an established tour incident. The continuity opportunity is to give Kavya ownership of the search.

**Recommendation:** Make Kavya the person retrieving the already scripted guest's book recommendation from her reading notes. Keep the existing title and guest-note illustration; avoid asserting a new household-wide migration from Notion as if it were shown in her journal scene.

Evidence: [content/families/iyer.json:74](</home/liam/devel/ci/CI-Virtual-Home/content/families/iyer.json:74>), [content/families/iyer.json:816](</home/liam/devel/ci/CI-Virtual-Home/content/families/iyer.json:816>), [scripts/film/uncloud-series.json:25](</home/liam/devel/ci/CI-Virtual-Home/scripts/film/uncloud-series.json:25>), [scripts/film/mix-uncloud.json:117](</home/liam/devel/ci/CI-Virtual-Home/scripts/film/mix-uncloud.json:117>), [scripts/film/uncloud-posts.json:25](</home/liam/devel/ci/CI-Virtual-Home/scripts/film/uncloud-posts.json:25>), [scripts/film/villa_inserts.py:97](</home/liam/devel/ci/CI-Virtual-Home/scripts/film/villa_inserts.py:97>), [copy/houses/mesamariposa.md:677](</home/liam/devel/ci/CI-Virtual-Home/copy/houses/mesamariposa.md:677>).

App references: [Official source 1](https://obsidian.md/help/Files%2Band%2Bfolders/How%2BObsidian%2Bstores%2Bdata).

### iyer-08 · P2 · Video 05 Nextcloud

Sharing a revised menu is a legitimate additional example, but the anonymous vegan-menu story has no stated participant or reason alongside Meenakshi's contracts and glossary. The scene is intentionally an episode overlay, not an incorrect contract caption. Its Apply vegan edit action also should not be read as proof of a configured office-editor integration.

**Recommendation:** Add a brief family-supper purpose and name Meenakshi as the person sharing the checked menu. Describe a revised file being shared; do not promise automatic edits, ONLYOFFICE linking or synchronisation. Keep the existing Menu 01/Menu 02 illustration and app.

Evidence: [content/families/iyer.json:470](</home/liam/devel/ci/CI-Virtual-Home/content/families/iyer.json:470>), [content/families/iyer.json:509](</home/liam/devel/ci/CI-Virtual-Home/content/families/iyer.json:509>), [scripts/film/uncloud-series.json:26](</home/liam/devel/ci/CI-Virtual-Home/scripts/film/uncloud-series.json:26>), [scripts/film/mix-uncloud.json:122](</home/liam/devel/ci/CI-Virtual-Home/scripts/film/mix-uncloud.json:122>), [scripts/film/uncloud-posts.json:26](</home/liam/devel/ci/CI-Virtual-Home/scripts/film/uncloud-posts.json:26>), [scripts/film/villa_inserts.py:106](</home/liam/devel/ci/CI-Virtual-Home/scripts/film/villa_inserts.py:106>), [assets/story/episode.ts:70](</home/liam/devel/ci/CI-Virtual-Home/assets/story/episode.ts:70>).

App references: [Official source 1](https://docs.nextcloud.com/server/latest/user_manual/en/files/sharing.html).

### iyer-09 · P2 · guest-match within Arjun's room chapter

The sibling-photo moment fits Arjun and Immich, and the current frog prop supports it. Its baked bed target is in the primary bedroom, although it follows two guest-bedroom stops under Arjun's room. The copy does not explain that short visit to the parents' room. This is a location cue, not a fresh geometry or visibility finding.

**Recommendation:** Add a short phrase that Arjun stops in the parents' room to photograph Kavya's framed frog. Keep the current anchor and the photograph backup. Do not describe a different historic painting as her work or relocate any artwork.

Evidence: [content/families/iyer.json:107](</home/liam/devel/ci/CI-Virtual-Home/content/families/iyer.json:107>), [content/families/iyer.json:697](</home/liam/devel/ci/CI-Virtual-Home/content/families/iyer.json:697>), [content/families/iyer.bake.json:27](</home/liam/devel/ci/CI-Virtual-Home/content/families/iyer.bake.json:27>), [content/houses/mesamariposa.json:2236](</home/liam/devel/ci/CI-Virtual-Home/content/houses/mesamariposa.json:2236>), [content/houses/mesamariposa.json:2374](</home/liam/devel/ci/CI-Virtual-Home/content/houses/mesamariposa.json:2374>), [scripts/test-mesamariposa-art.mts:21](</home/liam/devel/ci/CI-Virtual-Home/scripts/test-mesamariposa-art.mts:21>), [copy/houses/mesamariposa.md:223](</home/liam/devel/ci/CI-Virtual-Home/copy/houses/mesamariposa.md:223>).

App references: [Official source 1](https://docs.immich.app/features/mobile-backup/).

### iyer-10 · P2 · Video 10 Jitsi Meet and its app-story promise

The affectionate Grandma practice call fits a real Jitsi use case. Off-home relatives need the hosted service to be reachable; the script does not claim an offline call, and this absence of deployment detail is not evidence of an app or story defect. The text-reveal example does not prove a connected call.

**Recommendation:** Keep the family-call premise and normal call language. If surrounding copy promises no external services or no network setup, scope that claim to the verified deployment. Do not insert server configuration into the family dialogue. Abuela/Spanish practice are authored details, not something inferred from the surname.

Evidence: [scripts/film/uncloud-series.json:31](</home/liam/devel/ci/CI-Virtual-Home/scripts/film/uncloud-series.json:31>), [scripts/film/mix-uncloud.json:147](</home/liam/devel/ci/CI-Virtual-Home/scripts/film/mix-uncloud.json:147>), [scripts/film/uncloud-posts.json:31](</home/liam/devel/ci/CI-Virtual-Home/scripts/film/uncloud-posts.json:31>), [copy/houses/mesamariposa.md:625](</home/liam/devel/ci/CI-Virtual-Home/copy/houses/mesamariposa.md:625>), [scripts/film/villa_inserts.py:197](</home/liam/devel/ci/CI-Virtual-Home/scripts/film/villa_inserts.py:197>), [assets/story/episode.ts:125](</home/liam/devel/ci/CI-Virtual-Home/assets/story/episode.ts:125>).

App references: [Official source 1](https://jitsi.github.io/handbook/docs/devops-guide/devops-guide-quickstart/).

### iyer-11 · P2 · Video 09 Donetick step labels and voiceover

Who watered the herbs needs completion language, but Kavya took mint and I took basil can mean choosing or picking herbs rather than watering them, and I has no named speaker. Donetick's real completion history and points support keeps score; that feature is not an error. The watering task is an additional example beyond the tour's Memos note.

**Recommendation:** Use explicit states such as Kavya watered mint and Basil is next, and identify any speaker rather than using an unexplained I. Describe recording or checking a turn. If retaining Set a reminder, avoid suggesting that every delivery stays local without verifying its configured notification channel.

Evidence: [scripts/film/uncloud-series.json:30](</home/liam/devel/ci/CI-Virtual-Home/scripts/film/uncloud-series.json:30>), [scripts/film/mix-uncloud.json:142](</home/liam/devel/ci/CI-Virtual-Home/scripts/film/mix-uncloud.json:142>), [scripts/film/uncloud-posts.json:30](</home/liam/devel/ci/CI-Virtual-Home/scripts/film/uncloud-posts.json:30>), [content/families/iyer.json:966](</home/liam/devel/ci/CI-Virtual-Home/content/families/iyer.json:966>), [copy/videos/mesamariposa-09-donetick.md:13](</home/liam/devel/ci/CI-Virtual-Home/copy/videos/mesamariposa-09-donetick.md:13>), [scripts/film/villa_inserts.py:177](</home/liam/devel/ci/CI-Virtual-Home/scripts/film/villa_inserts.py:177>).

App references: [Official source 1](https://github.com/donetick/donetick).

### iyer-12 · P3 · table-glossary time cue

A year later abruptly advances time between breakfast, lesson preparation and lunch vignettes. The useful story is a returning client and an agreed term; the exact year adds no necessary payoff.

**Recommendation:** Consider A returning client calls, preserving the repeat-work relationship without implying that the family's ages or the whole tour have advanced a year.

Evidence: [content/families/iyer.json:352](</home/liam/devel/ci/CI-Virtual-Home/content/families/iyer.json:352>), [content/families/iyer.json:509](</home/liam/devel/ci/CI-Virtual-Home/content/families/iyer.json:509>), [content/families/iyer.json:586](</home/liam/devel/ci/CI-Virtual-Home/content/families/iyer.json:586>), [copy/houses/mesamariposa.md:479](</home/liam/devel/ci/CI-Virtual-Home/copy/houses/mesamariposa.md:479>).

Shared findings also apply: [casting, naming, episode continuity, interaction scope and version consistency](README.md#shared-findings).

## Every tour stop

| Stop / headline | Person / app | Character fit | App fit | Scene element / fit | Verdict | Next copy change |
| --- | --- | --- | --- | --- | --- | --- |
| 01 `ftue-delivery` · A parcel at the villa | Family / not attributed · setup | Ravi carries the parcel and Kavya makes room; both participate naturally. | Setup introduces the product without an app or automation claim. | front-door: The bake resolves the front-door target. | Keep | Retain the shared preparation and concrete household stakes. [—] |
| 02 `ftue-unbox` · What fits on one shelf? | Family / not attributed · setup | Arjun gets a practical setup contribution beyond gaming. | Package contents are described rather than attributed to an app. | core: The Core target and stated credenza are consistent with the authored setup. | Keep | Keep the recovery USB wording as supplied; avoid adding a setup function not in this beat. [—] |
| 03 `ftue-plug-in` · Kavya gets the first press | Family / not attributed · setup | Ravi handles power and Kavya gets the button press. | The authored setup network behaviour is internally consistent. | core: The baked target is the Core, with the authored ring/wake emphasis. | Keep | Retain the division of actions and concise sequence. [—] |
| 04 `ftue-join` · A phone is enough | Family / not attributed · setup | Meenakshi takes an ordinary household setup step. | The phone rows distinguish joining the Core network from entering home-network credentials. | core: Core framing supports the phone-style card. | Keep | Keep the concrete phone and network vocabulary. [—] |
| 05 `ftue-pick` · A toolkit for two languages | Family / not attributed · setup | Translation and bilingual contracts directly suit Meenakshi's agency. | LibreTranslate fits; the catalog and container documentation support Desktop Editors in a browser session. | core: App selection occurs at the Core; no additional office prop is claimed. | Keep | Keep the full ONLYOFFICE Desktop Editors product name. Do not turn editing contracts into a signing or legal-validity claim. [—] |
| 06 `ftue-hello` · Meet Clover | Meenakshi · ci-hermes | Meenakshi's first checked interaction fits; naming an invented agent does not meet the editorial brief. | Hermes runs locally and the chosen chat-service note appropriately limits the claim. | core: The Core/sofa context is consistent with the setup. | Revise | Use the agent throughout and a short first-message acknowledgement; retain the chat-channel disclosure. [iyer-03, SH-02] |
| 07 `living-playlist` · That tune from breakfast | Ravi · navidrome | Kavya humming and Ravi recognising the tune is a specific, affectionate exchange. | Navidrome plays an existing collection; it is not being asked to identify a hummed tune. | chesterfield-sofa: The bake targets the living-room sofa and the caption uses Ravi's phone, not a nonexistent living-room TV. | Keep | Keep Ravi as the person who recognises and chooses the track. [—] |
| 08 `table-brochure` · A rush job before breakfast | Meenakshi · libretranslate | A rush brochure alongside tutoring fits Meenakshi's two lines of work. | A downloaded Spanish model produces a first draft; she checks every line. | trestle-table: The conservatory trestle-table anchor fits the established work location. | Keep | Retain the downloaded-model condition and her explicit review. Do not add research, web lookup or an unsupported document format. [—] |
| 09 `table-reschedule` · Can we move the lesson? | Meenakshi · ci-hermes | Meenakshi supplies two openings and approves the reply, matching her profile. | Drafting from supplied notes is bounded; the text does not claim calendar access or automatic sending. | fireplace: The dining-room fireplace target remains near her established table; no scene change is needed. | Revise | Replace the name and dialogue label with the agent and retain her supplied times and manual sending. [iyer-03, SH-02] |
| 10 `table-clearing` · Whose turn is it? | Arjun · donetick | Arjun checks and completes a household responsibility. | Donetick supports assignment and recorded completion. | trestle-table: The baked dining-table target fits the exact task. | Keep | Preserve this Donetick story; bound the HomeHub supper-board copy separately. [iyer-06] |
| 11 `table-columns` · One contract, two languages | Meenakshi · onlyoffice | Meenakshi aligns bilingual clauses herself, a credible translator's task. | Desktop Editors via a browser-hosted desktop is supported; this is editing, not e-signing. | room: The dining-room target fits her established conservatory workplace. | Keep | Retain the full product name and manual editing. Avoid adding signature collection or a Nextcloud connection. [—] |
| 12 `table-glossary` · What did we call it? | Meenakshi · nextcloud | An agreed client term gives Meenakshi a useful professional memory aid. | Nextcloud file storage fits; the source does not claim the app researched or validated the term. | trestle-table: The conservatory table remains appropriate. | Keep | Keep the agreed-term payoff; consider the returning-client wording in the polish finding. [iyer-12] |
| 13 `kitchen-recipe` · Almost out of tamarind | Kavya · homehub | Kavya notices a specific shortage and helps before Meenakshi shops. | HomeHub's collaborative shopping list fits the manual addition. | fridge: The fridge/kitchen anchor fits checking supplies; no automatic inventory sensor is claimed. | Keep | Keep the small contribution and manual list update. [—] |
| 14 `kitchen-bell` · Lunch is ready | Ravi · n8n | Ravi cooking and trying to reach upstairs broadens his domestic role. | A manually started n8n HTTP workflow can publish through ntfy. | range: The range anchor motivates lunch readiness; it is not described as sensing or triggering anything. | Keep | Preserve Ravi starting the workflow. Do not add stove sensing or a nothing-leaves-the-house claim. [—] |
| 15 `guest-session` · One more lap upstairs | Arjun · steam-headless | A racing session fits fifteen-year-old Arjun's established gaming interest. | Steam Headless supports browser access with audio; the Valve-account note is present. | wall-tv: The bake resolves the guest-room wall TV; the story specifies a browser client rather than a console. | Keep | Retain home Wi-Fi, the browser wording and Valve-account note; do not strengthen performance claims. [—] |
| 16 `guest-vault` · Another password reset? | Arjun · vaultwarden | Arjun looking up his own Steam password follows the gaming task. | A personal Vaultwarden vault fits storing and retrieving a credential. | room: The guest-bedroom room target continues the same activity without an invented computer prop. | Keep | Retain his own vault and ordinary lookup; avoid implying that the whole family shares his login. [—] |
| 17 `guest-match` · A second home for Kavya’s frog | Arjun · immich | Arjun valuing Kavya's painting is a strong sibling moment. | Immich can back up the phone photograph; it does not store the physical canvas. | canopy-bed: Current art includes the frog, but the baked bed is in the parents' primary bedroom. | Revise | Add the brief visit-to-the-parents'-room cue and keep the photograph backup. [iyer-09] |
| 18 `kids-tortoise` · How long can a tortoise live? | Kavya · razzia | Kavya creates the quiz and Arjun guesses, giving each sibling agency. | Razzia supports authored quizzes, numerical estimation and separate player devices. | kids-desk: Her desk is an appropriate host location; the source need not invent a television there. | Keep | Keep the question open. Verify a species and source only if a numerical answer is added later. [—] |
| 19 `kids-label` · How do you say frog? | Kavya · libretranslate | Kavya chooses a label for her own art. | The downloaded English-Spanish translation task fits LibreTranslate. | easel: The easel target and explicit RANA artwork support the authored frog wording. | Keep | Preserve frog/rana here and make the video an explicitly different follow-up word. [iyer-01] |
| 20 `kids-journal` · One line after school | Kavya · obsidian | A favourite sentence from a library book is a modest, specific reading habit for Kavya. | Obsidian's plain Markdown files and browser-hosted package fit the wording. | kids-desk: The baked kids-desk target fits the writing task. | Keep | Keep the tour and give Kavya ownership of the related video search. [iyer-07] |
| 21 `records-trim` · Keep the music, lose the count-in | Ravi · audiomass | A small count-in edit fits Ravi's sound-design work without making him a performer. | AudioMass can trim audio; the dedicated sample interaction previews a selected range. | record-player: The record player motivates music, but the implementation generates a digital sample rather than reading the vinyl. | Revise | Call it a sample recording, keep the narrow for-this-edit comparison, and align the video with the existing compare control. [iyer-04, iyer-05] |
| 22 `records-week` · A gap for retakes | Ravi · super-productivity | Reserving retake time and logging sessions fits a working sound designer. | Companion Planning handles availability and Super Productivity handles time tracking; the source attributes judgement to Ravi. | room: The primary-bedroom room target is consistent with his established upstairs work area. | Keep | Keep Ravi as the person comparing his session log and deciding which recordings need more time. [—] |
| 23 `records-delivery` · A door for every scene | Ravi · ci-hermes | Door, hinge and latch files give Ravi's sound-pack work welcome specificity. | The agent drafts from a supplied file list; Ravi checks and sends. No automatic file inspection or delivery is established. | canopy-bed: The upstairs bed target is in his established primary-bedroom work area. | Revise | Use the agent and retain the file-list input, concrete sounds and manual sending. [iyer-03, SH-02] |
| 24 `garden-planter` · Did anyone water this one? | Kavya · memos | Kavya prevents Ravi repeating a job by showing him her note, a convincing family exchange. | A dated Memos note fits; it does not need task synchronisation or automatic sensing. | planter: The bake resolves a planter by the pool garden. | Keep | Keep this simple note-and-show action and distinguish the extra rota example in its own copy. [—] |
| 25 `outro-street` · What would you keep at home? | Family / not attributed · — | Returning to each person's meaningful objects is a good family ending. | The glossary and photo have established storage tasks; the favourite record does not have an established transfer to the Core. | street: The street pull-back suits a closing invitation and needs no scene change. | Revise | Separate the stored glossary/photo from the browser music edit and revise the old-record closing question alongside it. [iyer-02] |

## Every series script

These rows cover the on-screen script, the corresponding narration and social post. All second-through-tenth episode controls are scripted text reveals. The first episode has the home’s dedicated demonstration.

| Video / app | Hook | Scene / underlying tour app | Verdict | Issue or rationale | Recommendation |
| --- | --- | --- | --- | --- | --- |
| 01 AudioMass | Can you lose the two taps? | records-trim / audiomass | Revise | Character: a count-in edit suits Ravi. App: trimming is real. Scene: the generated six-second sample and record-player illustration do not establish vinyl input or the Export step shown in the script. | Use sample-recording wording and replace Export with Compare the trim, matching the dedicated demo. Keep the modest comparison with Audition for this edit. [iyer-04, iyer-05] |
| 02 LibreTranslate | How do you say butterfly in Spanish? | kids-label / libretranslate | Revise | Character: the video gives Meenakshi a task belonging to Kavya in the tour. App: Spanish translation fits. Scene: the butterfly insert and mariposa differ from the tour's frog/RANA art. | Frame it as Kavya's next vocabulary word with Meenakshi helping, after frog/rana. Keep the existing butterfly illustration and make hook, voiceover and post explicit about the second word. [iyer-01] |
| 03 HomeHub | Who’s setting the table tonight? | table-clearing / donetick | Revise | Character: the children's supper jobs fit. App: the chore board is supported. Scene: the table and kitchen fit, but a wholesale chore migration becomes confusing when the full tour resumes its Donetick task. | Describe HomeHub as the board for this supper; retain Kavya's plates and Arjun's glasses, and remove the claim that all chores moved there. [iyer-06] |
| 04 Obsidian | What book did our guest love? | kids-journal / obsidian | Revise | Character: the anonymous guest-reading search loses Kavya's established role. App: searching local reading notes is credible. Scene: the authored guest-note insert is a separate example, not an Immich card error. | Name Kavya as the person finding the already scripted guest recommendation in her reading notes. Preserve Desert Bloom and the existing illustration. [iyer-07] |
| 05 Nextcloud | Which menu is final? | table-columns / onlyoffice | Revise | Character: an unnamed menu editor weakens the Iyer connection. App: sharing an updated file is supported; an editor integration is not established. Scene: the menu insert intentionally supplies a separate family-supper example. | Name Meenakshi sharing the checked supper menu and distinguish that task from her client glossary when continuing the tour. Describe sharing a revised file without inventing an automatic edit or app connection. [iyer-08] |
| 06 mStream | Take the music to dinner? | records-trim / audiomass | Revise | Character: that's Ravi playing and his own recording add a pianist/performance credit. App: streaming an existing collection fits mStream. Scene: the record motif uses the generated sample; mStream is an additional app absent from the main tour. | Let Ravi choose a track from his collection for dinner. Present this as an additional streaming example and avoid implying a transfer from the vinyl or AudioMass. [iyer-04] |
| 07 PhotoPrism | Which view should we frame? | garden-planter / memos | Keep | Character: choosing a family home photograph is believable. App: browsing and selecting album images fits. Scene: Patio/Villa/Dining photo cards support a prospective print choice. This video-only app is distinct from Arjun's Immich backup and is not a broken route. | Keep the human choice of a prospective print. In surrounding handoff copy, identify it as an additional photo-library example; do not infer migration from Immich, a printer operation or a change to the framed frog. [—] |
| 08 VaultWarden | Where’s the guest Wi-Fi password? | guest-vault / vaultwarden | Keep | Character: a household guest-Wi-Fi lookup is ordinary. App: searching a stored vault entry fits. Scene: the masked credential illustration is clear; the social card intentionally supplies a different example from Arjun's Steam password. | Keep the masked result and a deliberate vault lookup. No new shared-login or automatically retrieved Wi-Fi-password claim is needed. [—] |
| 09 Donetick | Who watered the patio herbs? | garden-planter / memos | Revise | Character: Kavya helping with watering fits, but I is unassigned. App: completion history, points and reminders exist. Scene: mint/basil illustrations fit the additional garden example, while took is ambiguous about completion. | Use clear watering and next-turn language, identify any narrator, and avoid implying automatic watering detection or unverified local reminder delivery. [iyer-11] |
| 10 Jitsi Meet | Spanish practice with Grandma? | guest-match / immich | Keep | A family practice call fits Jitsi and the authored relationship. The call card is a scripted example; remote reachability is a normal deployment dependency, not a demonstrated failure. | Keep the warm call and identify it as an additional vignette when continuing into the tour. Avoid broader offline or no-setup claims; keep implementation details out of the dialogue. [iyer-10] |

## Closing and next action

| Current closing | Button / destination | Review | Recommendation |
| --- | --- | --- | --- |
| What would you do with one old record? Find a music app in Companion Hub and check its price and privacy label. | See Companion Core · https://ci.computer/core | The current closing is covered by the family findings. Check that its invitation leads naturally to the existing Core button and names only the digital files/actions the story established. | Use the family benefit to lead into the existing Companion Core offer. Keep the app-listing links available for individual alternatives; do not invent a saving or change a destination in this review. |

## Sources and verification

| Reference | What it supports |
| --- | --- |
| [AudioMass official introduction](https://audiomass.co/about.html) | Browser audio loading, trimming, recording and export are real capabilities; these do not prove a vinyl-to-Core transfer in this story. |
| [LibreTranslate official quickstart](https://docs.libretranslate.com/) | Self-hosted text translation uses Argos Translate rather than sending requests to Google Translate. |
| [LibreTranslate supported language models](https://docs.libretranslate.com/guides/supported_languages/) | English-to-Spanish and Spanish-to-English models exist. |
| [ONLYOFFICE container maintainer documentation](https://docs.linuxserver.io/images/docker-onlyoffice/) | A desktop application can be streamed to a browser. Desktop Editors in a browser session is not intrinsically a false claim. |
| [ONLYOFFICE product distinction](https://helpcenter.onlyoffice.com/desktop/desktop-faq) | Desktop Editors and the native online Docs suite are different products; retain the full packaged product name. |
| [Obsidian official data storage help](https://obsidian.md/help/Files%2Band%2Bfolders/How%2BObsidian%2Bstores%2Bdata) | Vault notes are local Markdown text files that other editors can open. |
| [Obsidian container maintainer documentation](https://docs.linuxserver.io/images/docker-obsidian/) | The packaged desktop app can be accessed through a browser session. |
| [HomeHub upstream](https://github.com/surajverma/homehub) | Both a collaborative shopping list and a household chore tracker are supported. A chore-board video is not an absent-feature error. |
| [Donetick upstream](https://github.com/donetick/donetick) | Assigned recurring chores, recorded completions, points and reminders are supported. Notification delivery depends on the chosen channel and version. |
| [Nextcloud official file-sharing manual](https://docs.nextcloud.com/server/latest/user_manual/en/files/sharing.html) | Files and folders can be shared. Browser document editing uses a collaborative editing solution; sharing alone does not establish an editor integration. |
| [mStream upstream](https://github.com/IrosTheBeggar/mStream) | A personal music server and browser playback are supported; no performer credit or automatic AudioMass handoff follows from that. |
| [PhotoPrism official album guide](https://docs.photoprism.app/user-guide/organize/albums/) | People can organise and select their photographs in albums; choosing a prospective print is a reasonable use case. |
| [Vaultwarden upstream](https://github.com/dani-garcia/vaultwarden) | Self-hosted personal vaults work through compatible Bitwarden clients; the server is unofficial. |
| [Jitsi official self-hosting guide](https://jitsi.github.io/handbook/docs/devops-guide/devops-guide-quickstart/) | Hosting calls is supported. Off-network participants require reachable server addressing and appropriate network configuration. |
| [Steam Headless upstream](https://github.com/Steam-Headless/docker-steam-headless) | Browser access with audio and local game hosting are supported. This is not evidence of a particular game's performance on this Core. |
| [Razzia official introduction](https://razzia.app/docs/getting-started/introduction/) | A host can create quizzes and players can answer from separate devices using a PIN; the estimation-question format fits a numerical animal quiz. |
| [Immich official mobile-backup guide](https://docs.immich.app/features/mobile-backup/) | Selected phone photos can back up to the server, with Wi-Fi-only upload as the default. The backed-up object is the photograph, not the physical painting. |
| [Navidrome official overview](https://www.navidrome.org/docs/overview/) | A browser or compatible client can play an existing music collection. |
| [n8n official HTTP Request documentation](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.httprequest) | A configured workflow can call an HTTP API; the manual lunch notification does not require a stove sensor. |
| [ntfy official publishing guide](https://docs.ntfy.sh/publish/) | An HTTP request can publish a message to a topic. |
| [ntfy official iOS configuration](https://docs.ntfy.sh/config/#ios-instant-notifications) | Instant iOS notification delivery uses an upstream push relay. Local hosting should not become a claim that every delivery stays inside the house. |
| [Super Productivity upstream](https://github.com/super-productivity/super-productivity) | Manual task planning and time tracking fit Ravi's session log. They do not establish automatic assessment of recording quality. |
| [Memos upstream](https://github.com/usememos/memos) | A dated, self-hosted note fits Kavya recording and showing the watering date. |
| [Companion Hermes upstream](https://github.com/companionintelligence/CI-Hermes) | Local inference is supported, optional cloud providers exist, and release crash reporting has its own settings. Local drafting is narrower than an absolute privacy guarantee. |
| [Companion Planning upstream](https://github.com/companionintelligence/CI-Planning) | Planning time blocks and availability fits reserving Thursday. No connection to Super Productivity is established by this story. |

**Authored source:** [content/families/iyer.json](</home/liam/devel/ci/CI-Virtual-Home/content/families/iyer.json>). Bake anchors were checked in [content/families/iyer.bake.json](</home/liam/devel/ci/CI-Virtual-Home/content/families/iyer.bake.json>).

**Next update:** Keep Iyer in Villa Mesa Mariposa and retain the existing apps, routes, camera behaviour and props; this report proposes copy changes only. Resolve the two P1 scope issues first: distinguish the butterfly exercise from Kavya's frog and narrow the closing claim about what has actually been stored on the Core. Replace invented agent names, trait descriptions and dialogue labels with the agent across the source and derived public copy when the parent authorises the copy pass. Use sample recording for the AudioMass example, remove the unsupported Ravi performance credit, and make the first video's last step match the existing trim-comparison control. Add short named-purpose bridges to the supper board, reading-note search and shared menu; describe mStream, PhotoPrism and Jitsi as additional examples when handing back to the full tour. Add the parents'-room cue to Arjun's frog-photo moment and make the Donetick watering labels explicit about completion and the next turn. Verify remote-guest access for the Jitsi premise; preserve the existing human approvals, downloaded-model condition, Valve-account note and narrow hosting/privacy language. After copy approval, check all 10 scripts, their matching voiceovers/posts and the historical-output notice for wording consistency. Existing rendered clips must not be described as refreshed by this audit.

**Limits:** Review covers all 25 authored beats, the four member profiles, work/ages, phone rows, dialogue, notes and closing, plus all 10 matching series entries, mix voiceovers/sound captions, post captions and copy/videos documents. The current content/families/iyer.json contains no detail objects or separate detail steps/facts. All available beat fields were reviewed; video three-step text was reviewed separately. Baked anchors/resolved types and current house/prop source were inspected. No fresh render, geometry measurement, visibility test, device/client test or installed-app operation was performed. Two supplied historical Iyer screenshots, 03-before.jpg and 04-after.jpg, were inspected for the AudioMass sample interface. They do not establish the state of every current shot or a completed export. The house copy explicitly warns that previously rendered videos may use older wording. Current frog/RANA prop definitions take precedence over historic painting descriptions; no historic artwork was newly attributed to Kavya. Official upstream documentation verifies capability and dependencies, not the precise installed Hub version or a configured integration. No capability was declared absent merely because it was missing from a short feature list. Explicit social entry replaces the underlying tour card through director.ts and episode.ts. Videos 02–10 use scripted text-reveal steps; their buttons do not operate the named apps or update scene props. The AudioMass hero has dedicated playback/trim-preview behaviour. mStream, PhotoPrism and Jitsi are video-only additional apps with no main-tour introduction. Their deliberate episode overlays are not broken links; continuity comments concern narrative handoff into the full tour. Exact route/host accounting is left to the parent report. Current Iyer copy does not show e-signing or online research. Contract editing, manually checked translation and a child-authored quiz should not be expanded into those claims, automatic agent-to-app access or blanket privacy guarantees. Only this assigned JSON document was written. Production scripts, application source, copy books and other family reports were not edited.
