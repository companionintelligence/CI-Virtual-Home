# Fleet geometry review · 15 December 2026

**Preview status** — All 36 homes have follow-up measurements. At least 95.1% of the Core is visible in every sampled close-up. The device feet reached their designated support surfaces. Inspect the remaining lamp, tabletop and wall contacts before a public rollout.

## Measurements

Chromium on EGL sampled a baked app stop and the `ftue-plug-in` close-up in each home at 960 × 540. The baseline covered 2,870 objects and 6,549 support rays. The final sample combines the latest measured result per home, including four revised room layouts with fresh camera tracks. Counts for lamps, walls and other categories can overlap.

| Measure | Before | After | Decrease |
|---|---:|---:|---:|
| Collision candidates | 731 | 654 | 77 |
| P1 | 62 | 52 | 10 |
| P2 | 107 | 41 | 66 |
| P3 | 562 | 561 | 1 |
| Prop against wall | 323 | 303 | 20 |
| Collision involving a lamp | 71 | 33 | 38 |
| Objects with support exceptions | 300 | 190 | 110 |
| Lamps with support exceptions | 121 | 74 | 47 |
| Pots with support exceptions | 29 | 0 | 29 |
| Shelves with support exceptions | 6 | 2 | 4 |

P1 includes every contact involving the Core or its host, plus contacts where both objects are visible within 12 pixels of the projected point in a sampled view. P2 covers other lamp and tabletop contacts. P3 covers the remaining candidates. Nearby pixels and convex hulls can include harmless contacts. A candidate needs review before moving furniture. The remaining findings would fail the fleet’s `--strict` check.

## Confirmed changes

- **Cocoon** — Raised the middle of the arch mirror above the case and cleared the books. The mirror went from 1,516 blocked Core pixels to zero. Shelf and wall account for the remaining 63. A triangle check found 12 mirror triangles inside the Core box before and zero of 400 after, even with a 50 mm margin. The convex hull still spans the recess and flags the Core. The narrower mirror supports still seat in the shelf, which now registers as a separate 12 mm contact.
- **Modernhouse1 and Neweco** — Moved the small book stacks clear of the console bowl and onto the floating shelf respectively. Both now have support. Modernhouse1 retained all 7,699 Core pixels. The subsequent shelf move raised Neweco from 81.2% to 96.0% visibility.
- **Lamps** — Cleared Onestory’s curtain and BG Family’s kitchen lining. Fitted slimmer ginger lamp bases beside bowls in Garden Nook and BG Family. Matched selected consoles to their lamp heights, moved built-in bowls and nightstand books, and provided supports under the lamp feet. Hardbacks now carry five lamps over low nesting tables. Shelves and cubbies support reading lamps that floated 220 to 584 mm above six desktops.
- **Other objects** — Fitted older hob pots to the glass, cleared kitchen goods from wall finishes and glazing, and fitted small accessories to narrow tank lids and Epiphany’s trunk panel. Changes target existing prop placements or the legacy 918 mm dress slot.
- **Measurement changes** — Wall shelves previously got floor rays. The audit now tests the two rear brackets against wall surfaces. This change affects the comparison with the earlier support counts. Cute Starter lacks a bracket hit, and Onestory has a 13 mm gap at one bracket where the wainscot steps back. A lamp can rest on a stack of books whose own support is checked separately. Core rays still require the designated host.

## Core placement follow-up

- **Neweco** — Shifted the shelf 87 mm toward the room. The plaster now hides zero pixels, down from 1,206. The books and shelf still cover a small part of the case. The layout validator flags a table near the approach.
- **Epiphany** — Widened the desk from 1.2 to 1.4 m and moved it 14 mm off the finish. All four feet have support. The Core is 99.7% visible.
- **Palms** — Moved the fireplace and its column 230 mm from the workstation and turned the chair. All three desk contacts cleared and the Core is 99.7% visible.
- **Onestory** — Shifted the shelf 20 mm to clear the wainscot. The books and shelf still obscure 4.9% of the case.

## Risks for preview

1. **Lighting and support** — Inspect Modernhome Nora’s arc lamp at the north wall, Cocoon’s floor lamp at the partition, the study lamp against curtains in BG House Olcia, and pendant canopies under sloping roofs. Remaining candidates also include table plank seams, doors, railings and furniture against walls. Only two stops per home were sampled. Walkthrough transitions, lighting appearance and portrait crops need separate visual review.
2. **Payorote** — The bathroom accessory clears the wall but now registers a 5 mm contact with the toilet. Review the tank lid and flush button. This and the Cocoon mirror mount are included in the remaining counts.

## Per-home record

Core visibility and P1 counts use the follow-up measurements.

| Home | App stop | Collisions before → after | Support before → after | Core | P1 |
|---|---|---:|---:|---:|---:|
| asymmetry | living-books | 25 → 20 | 12 → 3 | 100.0% | 1 |
| aurora | living-scene | 0 → 0 | 0 → 0 | 100.0% | 0 |
| bgfamily | living-session | 70 → 57 | 8 → 4 | 99.7% | 5 |
| bghouse-olcia | office-notes | 29 → 27 | 13 → 8 | 99.6% | 2 |
| city-one-bed | nook-start | 4 → 3 | 5 → 4 | 99.6% | 1 |
| cocoon | living-plan | 27 → 24 | 21 → 13 | 99.3% | 6 |
| corner-penthouse | living-start | 8 → 7 | 5 → 1 | 100.0% | 1 |
| cutestarter | kids-lookup | 26 → 22 | 6 → 3 | 100.0% | 1 |
| epiphany | den-enquiry | 27 → 20 | 15 → 7 | 99.7% | 2 |
| familyhome | living-week | 27 → 27 | 10 → 7 | 100.0% | 3 |
| familyhouse-nora | kitchen-board | 22 → 20 | 10 → 4 | 100.0% | 1 |
| flowerycottage | study-site | 15 → 14 | 9 → 8 | 100.0% | 0 |
| garden-flat | study-summary | 7 → 7 | 5 → 4 | 99.7% | 1 |
| gardennook | living-album | 19 → 17 | 12 → 9 | 100.0% | 9 |
| lakecabin | garden-camera | 0 → 0 | 0 → 0 | 100.0% | 0 |
| mediterranean | salon-warranty | 72 → 70 | 14 → 8 | 99.7% | 2 |
| mesamariposa | records-trim | 0 → 0 | 0 → 0 | 100.0% | 0 |
| mirage | kitchen-gitea | 29 → 26 | 9 → 6 | 99.7% | 1 |
| modernhome-nora | living-music | 25 → 25 | 8 → 7 | 100.0% | 1 |
| modernhouse-nora | office-slots | 33 → 32 | 11 → 11 | 100.0% | 1 |
| modernhouse1 | lounge-forms | 30 → 29 | 7 → 2 | 100.0% | 1 |
| newcrest | kitchen-shelf | 21 → 19 | 5 → 4 | 99.3% | 1 |
| neweco | living-read | 23 → 19 | 12 → 8 | 96.0% | 1 |
| onestory | living-album | 18 → 14 | 11 → 9 | 95.1% | 2 |
| palms | study-tag | 17 → 14 | 8 → 6 | 99.7% | 1 |
| palnknoll | living-music | 34 → 32 | 12 → 9 | 100.0% | 1 |
| payorote | nook-tag | 20 → 20 | 10 → 8 | 100.0% | 2 |
| riverbend | living-scratch | 26 → 21 | 15 → 7 | 100.0% | 2 |
| seraphine | office-tuning | 0 → 0 | 0 → 0 | 100.0% | 0 |
| starter18k | bedroom-rota | 5 → 5 | 7 → 4 | 99.6% | 0 |
| studio-loft | loft-wall | 0 → 0 | 0 → 0 | 100.0% | 0 |
| sunnyhome | living-music | 11 → 10 | 6 → 4 | 100.0% | 0 |
| two-bed-flat | living-dns | 7 → 7 | 3 → 2 | 100.0% | 0 |
| valleyview | living-parade | 23 → 23 | 10 → 9 | 100.0% | 0 |
| vanilla | lib-repo | 23 → 15 | 19 → 10 | 99.7% | 1 |
| walkup-duplex | living-session | 8 → 8 | 2 → 1 | 99.7% | 2 |

## Camera integrity and reproduction

A separate Node comparison rebuilt 538 placements from the affected prop types with matched test seeds before and after. It found 111 changed placements across the 31 non-featured homes, identical random draw counts throughout, and matching geometry, colours and transforms for all 80 featured placements. This check covers prop construction. Whole-scene comparisons below use the browser.

The edited Core placements in Palms, Neweco, Epiphany and Onestory have regenerated floor plans, casting data and camera tracks. All measured camera locks match the house specifications. Prior to the changes, six runtime world hashes differed from their stored values in familyhome, gardennook, modernhouse1, palms, palnknoll and payorote. Check those hashes again before using motion goldens for sign-off.

The default command still uses the five gallery stops. The fleet option resolves each family through its house ID, checks one-to-one coverage against the house index and selects the first ordinary app beat for the other 31. Use a compiled checkout.

```sh
PORTAL_GL=egl node --experimental-strip-types scripts/audit-showcase-geometry.mts --all --json
PORTAL_GL=egl node --experimental-strip-types scripts/audit-showcase-geometry.mts --house cocoon,neweco,epiphany
node --experimental-strip-types scripts/story-bake.mts --check --all
```
