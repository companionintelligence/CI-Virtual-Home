# Homes gallery

The public portal features five homes. The editor, rendering tools and story validation keep the full catalogue.

## Selection

The December 2026 review opened all 36 tours in Chromium and inspected the gallery, start and a middle stop. The shortlist favours an identifiable exterior, a recognisable object or workspace in the first view and a different reason to use Companion Core in each home. The ordering is an editorial choice. No conversion data was available.

| Home | Featured stop | Why it earned a place |
| --- | --- | --- |
| Lake Cabin | `garden-camera` | The telescope and deck frame the water where a family saves wildlife camera clips locally with Frigate. |
| Villa Mesa Mariposa | `records-trim` | The desert palette contrasts with the waterfront. A record player makes Ravi’s audio editing project concrete. |
| Warehouse Loft | `loft-wall` | The brick print studio connects local AI to a poster design. The tour also has a continuous camera path. |
| Aurora | `living-scene` | A bright modern living room gives visitors a familiar example of local lighting control for movie night. |
| Seraphine | `office-tuning` | A grand piano makes the search for a tuning receipt memorable. This is the one Brennan home in the gallery. |

## Changing the selection

Edit [the ordered list](../../assets/showcase.ts), including the family slug, beat ID and gallery copy. Keep Aurora while it is the default player home. Check the exterior framing in [build-thumbs.mts](../../scripts/build-thumbs.mts). Run `pnpm run build` and `pnpm run portal:thumbs -- --showcase` to render the exterior, compact exterior and exact stop used for the preview. Use `--house <id>` for one home. Commit the images in `portal/showcase/`. The strict build checks the selected homes, stories, stops and files.

| Build | Result |
| --- | --- |
| `pnpm run portal:build -- --strict-families` | Five homes, five families and five interactive tours. |
| `pnpm run portal:preview -- --all-homes --out /tmp/ci-all-homes --port 8082` | Preview every home in the regular grid in a separate output directory. |
| `pnpm run portal:build -- --strict-families --all-homes` | Restore the full collection for deployment. |

The build flag cannot be passed in a visitor URL. It sets the public index, HTML, structured data, sitemap, thumbnails, home specs, family pages, social images, tour files, and previous and next links. A normal rebuild removes earlier full-catalogue output. Links to omitted family and home pages return 404. Before a campaign, update any ads pointing to those pages. Any separately hosted videos keep their own URLs.

## Visitor experience

On desktop the first row has two homes and the second has three. Portrait phones get a single column. Hover and keyboard focus request a scene preview. Click or tap opens a labelled dialog with the family story, facts, full tour, product links and disclosures. Escape returns focus to the tile. Without JavaScript the tile links to the family page.

**Step inside** sends a named beat and `entry=gallery` to the player. The camera waits for the visitor. **Look around** hides the text while the visitor moves the camera. **Back to shot** returns to the same stop. Full tours and ordinary shared moments keep their original start cards. Campaign parameters survive both entry paths.

## Verification

Run `pnpm run typecheck`, `node --experimental-strip-types --test scripts/test-showcase.mts`, `pnpm run story:copy -- --quiet`, and `pnpm run portal:test -- --only gallery,pages,previews,caching,campaign,motion,hooks --hook lander,mobile-site`. Check the featured stops on phones, including the camera toolbar in landscape. The five tours currently use captions. Verify performance on real phones before paid distribution.
