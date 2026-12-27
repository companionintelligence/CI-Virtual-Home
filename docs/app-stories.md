# Uncloud app stories

The gallery opens with the five [filmed homes](interactive-homes.md). Select any of the other 31 homes to try an app in a room or open the family tour. The Offices tab opens eight modeled workplaces. Pick a desk, table, workshop or server to see the examples there. The app selector switches stories without rebuilding the room.

The Apps tab searches all published listings by app, task or competing service. It includes the existing video stories. All other entries are scripted examples with an action, an outcome and a practical privacy tip. No action connects to an account or starts an installation. The separate store link goes to the actual Hub listing.

## Share a story

Use the scene link on an app card, the copy button in a room, or the table available under **About these stories**. The paths work on the Cloudflare preview and on a deployment of the full build.

| Path | Purpose |
| --- | --- |
| `/apps` | Search or filter all stories |
| `/apps?scope=alternatives` | See the apps for which Hub names a comparison |
| `/apps?place=agency-printworks` | Explore the print workshop’s catalog |
| `/s/immich` | Preserve a video’s original campaign and room |
| `/s/adguardhome` | Open an example in a home |
| `/s/agentzero` | Open an example at an office station |
| `/app-links.tsv` | Map every app to its scene, listing, price model, comparison and privacy label |

The release URL passed with `--site-url` sets the host in the table. Use the branch alias for a preview. The original 50 movie links retain their existing campaign parameters. The Desktop reviewer and Brand Studio export keep the app listing separate from the scene and hardware or download link.

## Editorial checks

The [Hub feed](https://hub.ci.computer/api/store) supplies app IDs, prices, privacy labels and the named alternatives. Only published, available entries are included. The 15 December 2026 snapshot lists every app as free on Hub. Hardware, hosting, licenses and provider fees can still apply. A comparison is for a task. It promises neither feature parity nor specific savings. Keep tracking disclosures and missing-label warnings visible.

`pnpm run story:store` compares every app that we name with a checkout of the store and writes `content/story/store-now.json`. When an app has left the store for good, take its listing out of `hub-listings.json` and its line out of `scenes/part*.tsv`. Its short link `/s/<app>` then leads to the page for addresses that do not exist, so wait with that while the app may come back.

Refresh the feed into a temporary file, then update the minimized copy. Review changes to existing offers and labels. The build rejects unreviewed price models, missing stories and broken film mappings.

```sh
curl -fsS https://hub.ci.computer/api/store -o /tmp/hub-store.json
node --experimental-strip-types scripts/store-snapshot.mts /tmp/hub-store.json
pnpm run build
pnpm run story:validate -- --complete
pnpm run portal:build -- --strict-families
pnpm run story:copy -- dist --strict
pnpm run portal:apps -- --dir dist --both
node --experimental-strip-types scripts/test-scene-links.mts --dir dist
```

Each line in `content/story/scenes/part*.tsv` contains the app ID, setting, question, action, result and privacy tip in that order. Keep one line per unfilmed app. Home assignments use a matching room and a baked camera stop. Workplace settings map to one of the eight planned offices. The public identity of a story is always its app ID.

For homes, write the action as a short verb phrase without a final period. For example, “Get breakfast ideas from leftovers” appears on the button as “You could use it to get breakfast ideas from leftovers.” Offices keep the label “Use case example”.

The `--featured-only` build removes the directory and the extra destinations. The older `--offices` switch is for draft company fixtures only. It is independent of the new workplace viewer. See the [geometry review](fleet-geometry.md) before public rollout.
