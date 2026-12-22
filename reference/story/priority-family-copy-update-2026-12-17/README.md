# Priority-family copy update · 17 December 2026

Updated the five priority families’ authored tours, 50 short-video scripts, timed voiceover text, social posts, featured demo wording and generated review book. All 127 stops retain their apps, scene anchors, camera values and interaction controls.

[Desktop review packet](</home/liam/Desktop/Featured family script review/README.md>) · [All 57 family findings](resolutions.md) · [Verification](verification.json) · [127-stop CSV](all-stops.csv)

| Family | Current source home | Planned review-only home | Stops | Video scripts | Story focus |
| --- | --- | --- | ---: | ---: | --- |
| Chaudhry | Lake Cabin | Aurora | 23 | 10 | Noor’s work, Imran’s parenting and their saved family moments stay distinct. The easel remains a house painting; photo workflows use existing digital files. Noor identifies the swans. |
| Halvorsen | Aurora | Lake Cabin | 22 | 10 | Ingrid’s booking, guest seating and reminders have distinct jobs. Mats reviews code rather than magically deploying a repaired form. Movie night is a routine; both partners have work and leisure. |
| Iyer | Villa Mesa Mariposa | Villa Mesa Mariposa | 25 | 10 | Kavya’s frog/rana leads into butterfly/mariposa with Meenakshi’s help. Ravi trims the existing sample. Photos, music and watering turns name the person and the digital task. |
| Valdivia | Warehouse Loft | Warehouse Loft | 30 | 10 | Open studios ties Ximena’s creative work together. Zaid’s client work stays distinct from helping her edition. Paper samples are mock-ups; people approve signatures, posts and mailings. |
| Brennan | Winthrop | Winthrop | 27 | 10 | Jean teaches piano and prepares for Friday’s recital. She asks the agent; John checks the original invoice before calling. Steve’s private backups and shared photos remain distinct. |

The Aurora/Lake Cabin casting swap remains a review decision. A migration would require a different scene/prop mapping and is outside this copy-only update. Winthrop retains the internal `seraphine` route ID.

Agent name and personality fields are absent from all five family sources. The schema now permits unnamed agents while retaining required runtime, job, voice, memory and limits. Public dialogue is labeled Agent. Existing person IDs, agents’ functional jobs and approval behavior remain. Juniper Events is an existing fictional business in Aurora’s booking illustration, not an agent name.

Video-only apps are separate examples for these families. Their captions, voiceovers and posts identify the owner and task; the episode card invites viewers into the family’s other apps and everyday stories. Text-reveal cards remain examples. The five dedicated demos retain their real sample interactions. Alternatives are compared for the task shown; no invented savings or blanket privacy promises were added.

The original `member=zara` tag at Chaudhry’s `nursery-album` is retained. Its headline, caption and review table explicitly make Imran the operator and Zara the photo subject. A future attribution/schema change can address the old generated Zara badge without pretending that a baby operates the app.

Reading holds and timing metadata were refreshed against the new words. Every baked position, look channel, field of view, pose, core ramp and selected film beat is preserved. Tour camera paths and all 73 house-spec/plan JSON files match the pre-update snapshot. See [timing.json](timing.json).

The Desktop packet contains one complete Markdown file per family, tables, 50 timed short-video scripts, social text and linked screenshots. Ten desktop/mobile hero runs passed, producing 60 current screenshots. Fifty scene-entry captures verify the canonical app routes with alternating desktop/mobile layouts. Older 44 interaction images and four Winthrop images are retained and labeled as references. Earlier review files and manual copy-book edits were archived before refresh.

Validation: complete 36-family story validation reports zero errors/reviews/warnings; typecheck passes; 139 story/schema/company checks pass; 15 scene-video/Brand Studio/clip checks pass; copy import round-trip tests pass; strict portal build passes. The 50 canonical scene routes pass, including three text-reveal steps, app/product links, reset and sharing. Final Grocy/Nextcloud/Baserow label checks passed against the final build. Updated Aurora and Villa captions also passed four final desktop/mobile runs.

Existing MP4s, recorded voiceovers and captions embedded in media still need new rendering and an audiovisual timing audit. This update changes source scripts and review material; it does not claim new audio or video masters. The current interactive family tours have no voice locks and use captions. No Cloudflare deployment was performed.

Before making stronger deployment claims, verify the actual device/media integrations, Frigate bird configuration, proposed n8n workflows, remote Jitsi reachability and creative-output provenance. Current copy scopes these correctly; these are not additional interactions implemented in this pass.
