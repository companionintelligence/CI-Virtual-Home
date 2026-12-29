# Uncloud app stories

Start at [Find an app story](https://homes.ci.computer/apps). Search for a service you use, filter by household or office, then follow a story to see one job done differently. The [office directory](https://homes.ci.computer/workplace) places examples at a desk, team table, workshop or server. The [five filmed examples](interactive-homes.md) also have a separate production guide.

## Show the decision

Use [the local site](../webgpu/README.md#start) for new tour controls until the corresponding release reaches production.

| The visitor asks | What to show | Evidence |
| --- | --- | --- |
| Can I bring this job home? | One task, its result and a named alternative where the catalog supports the comparison | [Directory](../webgpu/site/data/directory.ts) and [comparison rules](../webgpu/site/data/pairs.ts) |
| What can my agent see? | At a guided app stop, try **Apps & privacy** or **Read & explore**. Compare the scope of a task-only prompt and the full fictional scene. | [Preview](../webgpu/src/player/access.ts) and [tests](../webgpu/test/tourAccess.test.ts) |
| What does the real app send? | Show the dated listing label, including any tracking disclosure. Check configuration and provider details in the [Hub alternatives catalog](https://hub.ci.computer/store?category=alternatives). | [Listing snapshot](../content/story/hub-listings.json) and [label formatting](../assets/story/app-stories.ts) |
| Can I try a real conversation? | In [Lantern Quay](../webgpu/docs/HARBOUR.md), choose whether to connect a provider. The tour preview itself sends no prompts. | [Model settings](../webgpu/docs/VISITOR-AI.md) and [storage boundaries](agent-worlds.md#who-sees-what) |

## Share a story

Use the [published app links table](https://homes.ci.computer/app-links.tsv) or a story’s short link. The [directory tests](../webgpu/site/test/directory.test.ts) check that links used in films still lead to the intended places.

| Path | Purpose |
| --- | --- |
| `/apps` | Search or filter all stories |
| `/apps?scope=alternatives` | See the apps for which Hub names a comparison |
| `/apps?place=agency-printworks` | Explore the print workshop’s catalog |
| `/s/immich` | Preserve a video’s original campaign and room |
| `/s/adguardhome` | Open an example in a home |
| `/s/agentzero` | Open an example at an office station |
| `/app-links.tsv` | Map every app to its scene, listing, price model, comparison and privacy label |

[The site generator](../webgpu/site/render.ts) uses [the public site address](../webgpu/site/data/links.ts) in the table. Keep store and comparison URLs separate from campaign links. Never put visitor questions, model settings or credentials in shared links.

## Editorial checks

The [Hub feed](https://hub.ci.computer/api/store) supplies app IDs, prices, privacy labels and the named alternatives. [The reader](../webgpu/site/data/apps.ts) filters the saved snapshot and derives the check date from it. Hardware, hosting, licences and provider fees can still apply. Compare one task at a time. Keep tracking disclosures and missing-label warnings visible.

`pnpm run story:store` compares every app that we name with a checkout of the store and writes `content/story/store-now.json`. When an app has left the store for good, take its listing out of `hub-listings.json` and its line out of `scenes/part*.tsv`. Its short link `/s/<app>` then leads to the page for addresses that do not exist, so wait with that while the app may come back.

Refresh the feed into a temporary file, then update the minimized copy. Review changes to existing offers and labels. The build rejects unreviewed price models, missing stories and broken film mappings.

```sh
curl -fsS https://hub.ci.computer/api/store -o /tmp/hub-store.json
node --experimental-strip-types scripts/store-snapshot.mts /tmp/hub-store.json
pnpm run build
pnpm run story:validate -- --complete
cd webgpu
node scripts/build-stories.mjs
node scripts/build-stories.mjs --check
pnpm run test site/test/directory.test.ts site/test/copy.test.ts test/tourAccess.test.ts
pnpm run build
```

Review the changes to `public/stories/` alongside the source. The root package and `webgpu/` have separate lockfiles. Install with `pnpm install --frozen-lockfile` in each before running the checks. For the earlier portal only, run its checks from the repository root.

```sh
pnpm run portal:build -- --strict-families
pnpm run story:copy -- dist --strict
pnpm run portal:apps -- --dir dist --both
node --experimental-strip-types scripts/test-scene-links.mts --dir dist
```

Each line in `content/story/scenes/part*.tsv` contains the app ID, setting, question, action, result and privacy tip in that order. Keep one line per unfilmed app. Home assignments use a matching room and a baked camera stop. Workplace settings map to one of the eight planned offices. The public identity of a story is always its app ID.

For homes, write the action as a short verb phrase without a final period. For example, “Get breakfast ideas from leftovers” appears on the button as “You could use it to get breakfast ideas from leftovers.” Offices keep the label “Use case example”.

The `--featured-only` build removes the directory and the extra destinations. The older `--offices` switch is for draft company fixtures only. It is independent of the new workplace viewer. See the [geometry review](fleet-geometry.md) before public rollout.
