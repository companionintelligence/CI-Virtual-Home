# reference/

This folder holds design contracts and records. For the published experience see the [documentation index](../docs/README.md), [app examples](../docs/app-stories.md) and [OpenCompanion architecture](../docs/agent-worlds.md). The current [site generator](../webgpu/site/README.md) reads shared content. Its output lives in `webgpu/dist/`. The root `portal:build` command produces the earlier site in `dist/`.

| Where | What | State |
|---|---|---|
| [`HOUSE-SPEC.md`](HOUSE-SPEC.md) | The HouseSpec schema, the single source of truth for 3D, CAD plans and isometrics. | Live contract |
| [`APARTMENTS.md`](APARTMENTS.md) | A home that is one unit in a block: the recipe, the six, what adding a home changes. | Live |
| [`story/`](story/) | The story system: `personas.md` (the contract), `story-v3.md`, `lander.md`, `ads.md`, `film.md`, `bake.md`, `voice.md`, `player.md`, `validator.md`, `fine-print.md`, `persona-bible.md`, `persona-apps.md`, `personas/`, the derived `cast.md`. | Live contracts |
| [`PARAMETRIC-INTERIORS-PLAN.md`](PARAMETRIC-INTERIORS-PLAN.md) | The parametric and procedural interiors plan and roadmap. | Design plus roadmap |
| [`HOUSE-SYSTEM-REVIEW-2026-09-15.md`](HOUSE-SYSTEM-REVIEW-2026-09-15.md) | The September 2026 design verdict and work plan, written in CI-Common. | Historical |
| [`geometry/detectors-baseline.md`](geometry/detectors-baseline.md) | The z-fighting and collision detectors: thresholds, false-positive classes, self-tests and the first results on `aurora` and `seraphine`. The detectors themselves are on main (README, "Geometry detectors"). | Baseline record |
| [`office/`](office/) | Early `/office` design, brief, build contract and review. The current eight offices appear at [`/workplace`](https://homes.ci.computer/workplace). | Historical design. [Visibility](../webgpu/site/data/status.ts) and [office tests](../webgpu/site/test/offices.test.ts) describe the current site. |
| [`story/program-2026-10/`](story/program-2026-10/) | Records of the October 2026 marketing program: the gap analysis, the lander spec, the video plan and camera reviews, the stage-2 story reviews, the story-v3 inputs. | Historical |
