# Sculta home furniture: measured review

Isolated asset homes: **aurora, lakecabin, mesamariposa, seraphine, studio-loft**. 11 measured types; 52 timing cases; 104 selected captures; 130 distinct placement/profile checks.

Only supplied cases are tested. Newly authored models/placements and other homes are not marked tested by their presence in a manifest. Source/test-home flags remain separate from production approval.

Both variants use actual native materials and the same active generated-item batching container. Native batching is applied for real. Candidate attribute tuples are welded before indexed tangents; attributes are compacted after batching. Equal actual draw-call totals are reported as equal.

Mobile is host-browser touch/DPR/CPU emulation on the host GPU, not a real phone or WebXR result. Pixel dimensions below are actual drawing buffers. Geometry bytes count actual attribute/index arrays, including retained parts; they exclude textures, driver allocations and other GPU memory.

[Raw asset evidence](audit.json) · [Placement evidence](instance-audit.json) · [Methods, host and fingerprints](evidence-inputs.json) · [Image gallery](review.html)

| Profile | Home / model | Verified isolated placements | Triangles | Buffer KiB | Asset draws | Renderer calls | Actual buffer pixels |
|---|---|---:|---:|---:|---:|---:|---|
| desktop | aurora / barrel-chair | 1 | 1424 → 858 | 142.4 → 38.0 | 3 → 3 | 4 → 4 | 1440×900 → 1440×900 |
| desktop | aurora / bird-of-paradise | 3 | 884 → 976 | 28.2 → 24.4 | 2 → 2 | 3 → 3 | 1440×900 → 1440×900 |
| desktop | aurora / nesting-tables | 3 | 972 → 684 | 52.9 → 47.2 | 4 → 4 | 5 → 5 | 1440×900 → 1440×900 |
| desktop | aurora / rattan-armchair | 2 | 1876 → 1382 | 196.7 → 112.7 | 2 → 2 | 3 → 3 | 1440×900 → 1440×900 |
| desktop | aurora / round-coffee-table | 2 | 1272 → 820 | 67.6 → 59.7 | 1 → 1 | 2 → 2 | 1440×900 → 1440×900 |
| desktop | lakecabin / barrel-chair | 1 | 1424 → 858 | 142.4 → 38.0 | 3 → 3 | 4 → 4 | 1440×900 → 1440×900 |
| desktop | lakecabin / bird-of-paradise | 3 | 944 → 1036 | 30.0 → 25.6 | 2 → 2 | 3 → 3 | 1440×900 → 1440×900 |
| desktop | lakecabin / ladderback-chair | 6 | 1188 → 480 | 49.7 → 22.0 | 2 → 2 | 3 → 3 | 1440×900 → 1440×900 |
| desktop | lakecabin / nesting-tables | 2 | 972 → 684 | 48.4 → 44.4 | 4 → 4 | 5 → 5 | 1440×900 → 1440×900 |
| desktop | lakecabin / rocking-chair | 4 | 2444 → 890 | 101.9 → 57.6 | 2 → 2 | 3 → 3 | 1440×900 → 1440×900 |
| desktop | lakecabin / round-coffee-table | 1 | 1272 → 828 | 50.4 → 49.7 | 1 → 1 | 2 → 2 | 1440×900 → 1440×900 |
| desktop | lakecabin / sleigh-bed | 1 | 2532 → 1468 | 105.2 → 49.7 | 6 → 6 | 7 → 7 | 1440×900 → 1440×900 |
| desktop | lakecabin / trestle-table | 1 | 864 → 656 | 35.1 → 33.6 | 1 → 1 | 2 → 2 | 1440×900 → 1440×900 |
| desktop | mesamariposa / bird-of-paradise | 4 | 944 → 1036 | 29.8 → 25.5 | 2 → 2 | 3 → 3 | 1440×900 → 1440×900 |
| desktop | mesamariposa / canopy-bed | 1 | 2716 → 2220 | 133.2 → 105.4 | 9 → 9 | 10 → 10 | 1440×900 → 1440×900 |
| desktop | mesamariposa / ladderback-chair | 8 | 1188 → 480 | 49.7 → 22.0 | 2 → 2 | 3 → 3 | 1440×900 → 1440×900 |
| desktop | mesamariposa / mission-armchair | 2 | 2594 → 1068 | 113.3 → 64.8 | 3 → 3 | 4 → 4 | 1440×900 → 1440×900 |
| desktop | mesamariposa / nesting-tables | 5 | 972 → 684 | 48.4 → 44.4 | 4 → 4 | 5 → 5 | 1440×900 → 1440×900 |
| desktop | mesamariposa / rattan-armchair | 3 | 1876 → 1382 | 196.7 → 112.7 | 2 → 2 | 3 → 3 | 1440×900 → 1440×900 |
| desktop | mesamariposa / rocking-chair | 2 | 2444 → 890 | 101.9 → 57.6 | 2 → 2 | 3 → 3 | 1440×900 → 1440×900 |
| desktop | mesamariposa / round-coffee-table | 1 | 1272 → 820 | 50.4 → 47.1 | 1 → 1 | 2 → 2 | 1440×900 → 1440×900 |
| desktop | mesamariposa / trestle-table | 1 | 864 → 656 | 35.1 → 33.7 | 1 → 1 | 2 → 2 | 1440×900 → 1440×900 |
| desktop | seraphine / bird-of-paradise | 2 | 900 → 976 | 29.2 → 24.4 | 2 → 2 | 3 → 3 | 1440×900 → 1440×900 |
| desktop | seraphine / ladderback-chair | 2 | 1188 → 480 | 64.7 → 31.5 | 2 → 2 | 3 → 3 | 1440×900 → 1440×900 |
| desktop | seraphine / nesting-tables | 3 | 972 → 684 | 48.4 → 44.4 | 4 → 4 | 5 → 5 | 1440×900 → 1440×900 |
| desktop | studio-loft / sleigh-bed | 1 | 2132 → 1068 | 88.7 → 38.4 | 6 → 6 | 7 → 7 | 1440×900 → 1440×900 |
| mobile | aurora / barrel-chair | 1 | 1424 → 858 | 142.4 → 38.0 | 3 → 3 | 4 → 4 | 780×1688 → 780×1688 |
| mobile | aurora / bird-of-paradise | 3 | 884 → 976 | 28.2 → 24.4 | 2 → 2 | 3 → 3 | 780×1688 → 780×1688 |
| mobile | aurora / nesting-tables | 3 | 972 → 684 | 52.9 → 47.2 | 4 → 4 | 5 → 5 | 780×1688 → 780×1688 |
| mobile | aurora / rattan-armchair | 2 | 1876 → 1382 | 196.7 → 112.7 | 2 → 2 | 3 → 3 | 780×1688 → 780×1688 |
| mobile | aurora / round-coffee-table | 2 | 1272 → 820 | 67.6 → 59.7 | 1 → 1 | 2 → 2 | 780×1688 → 780×1688 |
| mobile | lakecabin / barrel-chair | 1 | 1424 → 858 | 142.4 → 38.0 | 3 → 3 | 4 → 4 | 780×1688 → 780×1688 |
| mobile | lakecabin / bird-of-paradise | 3 | 944 → 1036 | 30.0 → 25.6 | 2 → 2 | 3 → 3 | 780×1688 → 780×1688 |
| mobile | lakecabin / ladderback-chair | 6 | 1188 → 480 | 49.7 → 22.0 | 2 → 2 | 3 → 3 | 780×1688 → 780×1688 |
| mobile | lakecabin / nesting-tables | 2 | 972 → 684 | 48.4 → 44.4 | 4 → 4 | 5 → 5 | 780×1688 → 780×1688 |
| mobile | lakecabin / rocking-chair | 4 | 2444 → 890 | 101.9 → 57.6 | 2 → 2 | 3 → 3 | 780×1688 → 780×1688 |
| mobile | lakecabin / round-coffee-table | 1 | 1272 → 828 | 50.4 → 49.7 | 1 → 1 | 2 → 2 | 780×1688 → 780×1688 |
| mobile | lakecabin / sleigh-bed | 1 | 2532 → 1468 | 105.2 → 49.7 | 6 → 6 | 7 → 7 | 780×1688 → 780×1688 |
| mobile | lakecabin / trestle-table | 1 | 864 → 656 | 35.1 → 33.6 | 1 → 1 | 2 → 2 | 780×1688 → 780×1688 |
| mobile | mesamariposa / bird-of-paradise | 4 | 944 → 1036 | 29.8 → 25.5 | 2 → 2 | 3 → 3 | 780×1688 → 780×1688 |
| mobile | mesamariposa / canopy-bed | 1 | 2716 → 2220 | 133.2 → 105.4 | 9 → 9 | 10 → 10 | 780×1688 → 780×1688 |
| mobile | mesamariposa / ladderback-chair | 8 | 1188 → 480 | 49.7 → 22.0 | 2 → 2 | 3 → 3 | 780×1688 → 780×1688 |
| mobile | mesamariposa / mission-armchair | 2 | 2594 → 1068 | 113.3 → 64.8 | 3 → 3 | 4 → 4 | 780×1688 → 780×1688 |
| mobile | mesamariposa / nesting-tables | 5 | 972 → 684 | 48.4 → 44.4 | 4 → 4 | 5 → 5 | 780×1688 → 780×1688 |
| mobile | mesamariposa / rattan-armchair | 3 | 1876 → 1382 | 196.7 → 112.7 | 2 → 2 | 3 → 3 | 780×1688 → 780×1688 |
| mobile | mesamariposa / rocking-chair | 2 | 2444 → 890 | 101.9 → 57.6 | 2 → 2 | 3 → 3 | 780×1688 → 780×1688 |
| mobile | mesamariposa / round-coffee-table | 1 | 1272 → 820 | 50.4 → 47.1 | 1 → 1 | 2 → 2 | 780×1688 → 780×1688 |
| mobile | mesamariposa / trestle-table | 1 | 864 → 656 | 35.1 → 33.7 | 1 → 1 | 2 → 2 | 780×1688 → 780×1688 |
| mobile | seraphine / bird-of-paradise | 2 | 900 → 976 | 29.2 → 24.4 | 2 → 2 | 3 → 3 | 780×1688 → 780×1688 |
| mobile | seraphine / ladderback-chair | 2 | 1188 → 480 | 64.7 → 31.5 | 2 → 2 | 3 → 3 | 780×1688 → 780×1688 |
| mobile | seraphine / nesting-tables | 3 | 972 → 684 | 48.4 → 44.4 | 4 → 4 | 5 → 5 | 780×1688 → 780×1688 |
| mobile | studio-loft / sleigh-bed | 1 | 2132 → 1068 | 88.7 → 38.4 | 6 → 6 | 7 → 7 | 780×1688 → 780×1688 |

Placement sums below count each isolated asset independently, including retained bedding/foliage. They do not deduplicate a whole home or measure whole-scene draw calls/VRAM.

| Home / profile | Checked placements | Triangles | Buffer KiB | Asset draws |
|---|---:|---:|---:|---:|
| aurora/desktop | 11 | 13440 → 10362 | 915.5 → 596.7 | 27 → 27 |
| aurora/mobile | 11 | 13440 → 10362 | 915.5 → 596.7 | 27 → 27 |
| lakecabin/desktop | 19 | 27864 → 14786 | 1229.6 → 700.2 | 45 → 45 |
| lakecabin/mobile | 19 | 27864 → 14786 | 1229.6 → 700.2 | 45 → 45 |
| mesamariposa/desktop | 27 | 38892 → 23342 | 2004.9 → 1272.9 | 71 → 71 |
| mesamariposa/mobile | 27 | 38892 → 23342 | 2004.9 → 1272.9 | 71 → 71 |
| seraphine/desktop | 7 | 7136 → 5024 | 338.4 → 248.7 | 20 → 20 |
| seraphine/mobile | 7 | 7136 → 5024 | 338.4 → 248.7 | 20 → 20 |
| studio-loft/desktop | 1 | 2132 → 1068 | 88.7 → 38.4 | 6 → 6 |
| studio-loft/mobile | 1 | 2132 → 1068 | 88.7 → 38.4 | 6 → 6 |

Timings are warmed sequential ABBA samples. Cells show native → candidate median / p95 milliseconds and valid sample counts. Fenced wall time is a separate proxy, never substituted for GPU elapsed time. Explicit repeats replace whole selected-type case sets in argument order; the last input wins even when slower. Earlier runs remain in raw evidence and timing history. Implementations may differ between runs, so these are not confidence intervals.

| Profile | Home / model | CPU submission | GPU elapsed | Fenced wall proxy | Disjoint / missing GPU samples (native; candidate) |
|---|---|---:|---:|---:|---|
| desktop | aurora / barrel-chair | 0.067 / 0.100 (n=96) → 0.067 / 0.100 (n=96) | 1.978 / 3.410 (n=96) → 1.886 / 2.702 (n=96) | 0.067 / 0.100 (n=96) → 0.067 / 0.100 (n=96) | 0 / 0; 0 / 0 |
| desktop | aurora / bird-of-paradise | 0.067 / 0.133 (n=96) → 0.067 / 0.133 (n=96) | 1.355 / 2.516 (n=96) → 1.509 / 3.128 (n=96) | 0.067 / 0.133 (n=96) → 0.067 / 0.133 (n=96) | 0 / 0; 0 / 0 |
| desktop | aurora / nesting-tables | 0.100 / 0.167 (n=96) → 0.067 / 0.133 (n=96) | 1.978 / 2.968 (n=96) → 1.465 / 1.790 (n=96) | 0.100 / 0.167 (n=96) → 0.067 / 0.167 (n=96) | 0 / 0; 0 / 0 |
| desktop | aurora / rattan-armchair | 0.067 / 0.133 (n=96) → 0.067 / 0.133 (n=96) | 2.106 / 3.299 (n=96) → 1.953 / 3.508 (n=96) | 0.067 / 0.133 (n=96) → 0.067 / 0.133 (n=96) | 0 / 0; 0 / 0 |
| desktop | aurora / round-coffee-table | 0.067 / 0.100 (n=96) → 0.067 / 0.133 (n=96) | 1.491 / 2.518 (n=96) → 1.480 / 2.614 (n=96) | 0.067 / 0.100 (n=96) → 0.067 / 0.133 (n=96) | 0 / 0; 0 / 0 |
| desktop | lakecabin / barrel-chair | 0.067 / 0.133 (n=192) → 0.067 / 0.133 (n=192) | 1.828 / 2.199 (n=192) → 2.009 / 3.159 (n=192) | 0.067 / 0.133 (n=192) → 0.067 / 0.133 (n=192) | 0 / 0; 0 / 0 |
| desktop | lakecabin / bird-of-paradise | 0.067 / 0.100 (n=384) → 0.067 / 0.100 (n=384) | 1.392 / 2.584 (n=384) → 1.437 / 2.665 (n=384) | 0.067 / 0.133 (n=384) → 0.067 / 0.100 (n=384) | 0 / 0; 0 / 0 |
| desktop | lakecabin / ladderback-chair | 0.067 / 0.100 (n=96) → 0.067 / 0.133 (n=96) | 1.591 / 2.704 (n=96) → 1.466 / 2.599 (n=96) | 0.067 / 0.100 (n=96) → 0.067 / 0.133 (n=96) | 0 / 0; 0 / 0 |
| desktop | lakecabin / nesting-tables | 0.067 / 0.133 (n=96) → 0.067 / 0.100 (n=96) | 2.566 / 3.575 (n=96) → 2.463 / 2.999 (n=96) | 0.067 / 0.133 (n=96) → 0.067 / 0.100 (n=96) | 0 / 0; 0 / 0 |
| desktop | lakecabin / rocking-chair | 0.067 / 0.133 (n=96) → 0.067 / 0.133 (n=96) | 1.734 / 3.178 (n=96) → 1.561 / 2.661 (n=96) | 0.067 / 0.133 (n=96) → 0.067 / 0.133 (n=96) | 0 / 0; 0 / 0 |
| desktop | lakecabin / round-coffee-table | 0.067 / 0.100 (n=96) → 0.033 / 0.100 (n=96) | 2.450 / 3.002 (n=96) → 1.960 / 3.380 (n=96) | 0.067 / 0.100 (n=96) → 0.067 / 0.100 (n=96) | 0 / 0; 0 / 0 |
| desktop | lakecabin / sleigh-bed | 0.067 / 0.133 (n=96) → 0.100 / 0.167 (n=96) | 2.736 / 3.961 (n=96) → 2.687 / 4.025 (n=96) | 0.067 / 0.133 (n=96) → 0.100 / 0.167 (n=96) | 0 / 0; 0 / 0 |
| desktop | lakecabin / trestle-table | 0.067 / 0.100 (n=384) → 0.067 / 0.133 (n=384) | 1.828 / 2.914 (n=384) → 1.851 / 2.734 (n=384) | 0.067 / 0.100 (n=384) → 0.067 / 0.133 (n=384) | 0 / 0; 0 / 0 |
| desktop | mesamariposa / bird-of-paradise | 0.033 / 0.100 (n=384) → 0.033 / 0.100 (n=384) | 1.143 / 2.090 (n=384) → 1.076 / 2.149 (n=384) | 0.067 / 0.100 (n=384) → 0.033 / 0.100 (n=384) | 0 / 0; 0 / 0 |
| desktop | mesamariposa / canopy-bed | 0.100 / 0.167 (n=96) → 0.100 / 0.200 (n=96) | 1.875 / 2.940 (n=96) → 1.991 / 2.916 (n=96) | 0.100 / 0.167 (n=96) → 0.100 / 0.200 (n=96) | 0 / 0; 0 / 0 |
| desktop | mesamariposa / ladderback-chair | 0.067 / 0.133 (n=96) → 0.033 / 0.067 (n=96) | 1.935 / 3.120 (n=96) → 1.895 / 3.233 (n=96) | 0.067 / 0.133 (n=96) → 0.067 / 0.067 (n=96) | 0 / 0; 0 / 0 |
| desktop | mesamariposa / mission-armchair | 0.067 / 0.133 (n=96) → 0.067 / 0.133 (n=96) | 2.441 / 3.597 (n=96) → 1.980 / 3.324 (n=96) | 0.067 / 0.133 (n=96) → 0.067 / 0.133 (n=96) | 0 / 0; 0 / 0 |
| desktop | mesamariposa / nesting-tables | 0.067 / 0.100 (n=96) → 0.067 / 0.100 (n=96) | 2.402 / 3.361 (n=96) → 1.905 / 2.961 (n=96) | 0.067 / 0.100 (n=96) → 0.067 / 0.100 (n=96) | 0 / 0; 0 / 0 |
| desktop | mesamariposa / rattan-armchair | 0.067 / 0.100 (n=96) → 0.067 / 0.100 (n=96) | 2.579 / 3.617 (n=96) → 2.598 / 3.380 (n=96) | 0.067 / 0.100 (n=96) → 0.067 / 0.100 (n=96) | 0 / 0; 0 / 0 |
| desktop | mesamariposa / rocking-chair | 0.067 / 0.133 (n=96) → 0.067 / 0.100 (n=96) | 1.948 / 2.964 (n=96) → 1.665 / 2.752 (n=96) | 0.067 / 0.133 (n=96) → 0.067 / 0.100 (n=96) | 0 / 0; 0 / 0 |
| desktop | mesamariposa / round-coffee-table | 0.067 / 0.100 (n=96) → 0.033 / 0.100 (n=96) | 1.936 / 3.040 (n=96) → 1.907 / 2.797 (n=96) | 0.067 / 0.100 (n=96) → 0.033 / 0.100 (n=96) | 0 / 0; 0 / 0 |
| desktop | mesamariposa / trestle-table | 0.033 / 0.067 (n=384) → 0.033 / 0.100 (n=384) | 1.652 / 2.861 (n=384) → 1.473 / 2.784 (n=384) | 0.033 / 0.067 (n=384) → 0.033 / 0.100 (n=384) | 0 / 0; 0 / 0 |
| desktop | seraphine / bird-of-paradise | 0.033 / 0.100 (n=96) → 0.067 / 0.100 (n=96) | 1.413 / 2.628 (n=96) → 1.358 / 2.764 (n=96) | 0.033 / 0.100 (n=96) → 0.067 / 0.100 (n=96) | 0 / 0; 0 / 0 |
| desktop | seraphine / ladderback-chair | 0.067 / 0.133 (n=96) → 0.067 / 0.100 (n=96) | 1.329 / 2.805 (n=96) → 1.656 / 3.281 (n=96) | 0.067 / 0.133 (n=96) → 0.067 / 0.100 (n=96) | 0 / 0; 0 / 0 |
| desktop | seraphine / nesting-tables | 0.067 / 0.167 (n=96) → 0.067 / 0.167 (n=96) | 1.721 / 2.298 (n=96) → 1.513 / 2.465 (n=96) | 0.067 / 0.167 (n=96) → 0.067 / 0.167 (n=96) | 0 / 0; 0 / 0 |
| desktop | studio-loft / sleigh-bed | 0.100 / 0.167 (n=96) → 0.067 / 0.167 (n=96) | 1.841 / 2.849 (n=96) → 1.792 / 2.061 (n=96) | 0.100 / 0.167 (n=96) → 0.067 / 0.167 (n=96) | 0 / 0; 0 / 0 |
| mobile | aurora / barrel-chair | 0.267 / 0.500 (n=96) → 0.233 / 0.367 (n=96) | 1.842 / 3.122 (n=96) → 1.859 / 2.667 (n=96) | 0.267 / 0.533 (n=96) → 0.233 / 0.367 (n=96) | 0 / 0; 0 / 0 |
| mobile | aurora / bird-of-paradise | 0.200 / 0.467 (n=96) → 0.167 / 0.300 (n=96) | 1.725 / 2.914 (n=96) → 1.540 / 2.810 (n=96) | 0.200 / 0.500 (n=96) → 0.167 / 0.300 (n=96) | 0 / 0; 0 / 0 |
| mobile | aurora / nesting-tables | 0.233 / 0.567 (n=96) → 0.267 / 0.433 (n=96) | 1.632 / 3.453 (n=96) → 1.490 / 2.519 (n=96) | 0.267 / 0.567 (n=96) → 0.267 / 0.433 (n=96) | 0 / 0; 0 / 0 |
| mobile | aurora / rattan-armchair | 0.200 / 0.333 (n=96) → 0.167 / 0.333 (n=96) | 1.922 / 3.202 (n=96) → 2.231 / 3.365 (n=96) | 0.200 / 0.333 (n=96) → 0.200 / 0.333 (n=96) | 0 / 0; 0 / 0 |
| mobile | aurora / round-coffee-table | 0.233 / 0.400 (n=96) → 0.200 / 0.300 (n=96) | 1.196 / 2.579 (n=96) → 1.333 / 2.844 (n=96) | 0.233 / 0.400 (n=96) → 0.200 / 0.333 (n=96) | 0 / 0; 0 / 0 |
| mobile | lakecabin / barrel-chair | 0.233 / 0.533 (n=192) → 0.233 / 0.400 (n=192) | 1.843 / 3.461 (n=192) → 2.038 / 2.568 (n=192) | 0.267 / 0.567 (n=192) → 0.233 / 0.400 (n=192) | 0 / 0; 0 / 0 |
| mobile | lakecabin / bird-of-paradise | 0.133 / 0.300 (n=384) → 0.133 / 0.300 (n=384) | 1.143 / 2.765 (n=384) → 1.148 / 2.837 (n=384) | 0.167 / 0.333 (n=384) → 0.133 / 0.300 (n=384) | 0 / 0; 0 / 0 |
| mobile | lakecabin / ladderback-chair | 0.233 / 0.433 (n=96) → 0.200 / 0.333 (n=96) | 2.021 / 3.686 (n=96) → 1.858 / 2.852 (n=96) | 0.233 / 0.433 (n=96) → 0.200 / 0.333 (n=96) | 0 / 0; 0 / 0 |
| mobile | lakecabin / nesting-tables | 0.200 / 0.367 (n=96) → 0.200 / 0.367 (n=96) | 2.086 / 3.021 (n=96) → 1.936 / 2.684 (n=96) | 0.233 / 0.433 (n=96) → 0.200 / 0.367 (n=96) | 0 / 0; 0 / 0 |
| mobile | lakecabin / rocking-chair | 0.167 / 0.300 (n=96) → 0.067 / 0.300 (n=96) | 2.140 / 3.025 (n=96) → 2.075 / 3.338 (n=96) | 0.167 / 0.300 (n=96) → 0.133 / 0.300 (n=96) | 0 / 0; 0 / 0 |
| mobile | lakecabin / round-coffee-table | 0.133 / 0.267 (n=96) → 0.133 / 0.267 (n=96) | 2.022 / 2.716 (n=96) → 2.044 / 2.693 (n=96) | 0.133 / 0.267 (n=96) → 0.133 / 0.267 (n=96) | 0 / 0; 0 / 0 |
| mobile | lakecabin / sleigh-bed | 0.267 / 0.433 (n=96) → 0.267 / 0.467 (n=96) | 2.381 / 3.404 (n=96) → 2.023 / 3.021 (n=96) | 0.267 / 0.467 (n=96) → 0.267 / 0.567 (n=96) | 0 / 0; 0 / 0 |
| mobile | lakecabin / trestle-table | 0.133 / 0.367 (n=384) → 0.133 / 0.300 (n=384) | 1.433 / 2.703 (n=384) → 1.403 / 2.886 (n=384) | 0.133 / 0.367 (n=384) → 0.167 / 0.333 (n=384) | 0 / 0; 0 / 0 |
| mobile | mesamariposa / bird-of-paradise | 0.133 / 0.333 (n=384) → 0.133 / 0.267 (n=384) | 1.079 / 1.957 (n=384) → 1.136 / 2.165 (n=384) | 0.133 / 0.333 (n=384) → 0.133 / 0.267 (n=384) | 0 / 0; 0 / 0 |
| mobile | mesamariposa / canopy-bed | 0.300 / 0.567 (n=96) → 0.300 / 0.967 (n=96) | 2.260 / 3.008 (n=96) → 2.267 / 3.101 (n=96) | 0.300 / 0.567 (n=96) → 0.300 / 0.967 (n=96) | 0 / 0; 0 / 0 |
| mobile | mesamariposa / ladderback-chair | 0.167 / 0.300 (n=96) → 0.167 / 0.467 (n=96) | 2.429 / 3.024 (n=96) → 2.076 / 3.116 (n=96) | 0.167 / 0.333 (n=96) → 0.200 / 0.500 (n=96) | 0 / 0; 0 / 0 |
| mobile | mesamariposa / mission-armchair | 0.167 / 0.433 (n=96) → 0.200 / 0.333 (n=96) | 2.409 / 3.212 (n=96) → 2.292 / 2.890 (n=96) | 0.167 / 0.433 (n=96) → 0.200 / 0.367 (n=96) | 0 / 0; 0 / 0 |
| mobile | mesamariposa / nesting-tables | 0.167 / 0.333 (n=96) → 0.167 / 0.600 (n=96) | 2.370 / 3.246 (n=96) → 2.160 / 2.890 (n=96) | 0.200 / 0.367 (n=96) → 0.167 / 0.667 (n=96) | 0 / 0; 0 / 0 |
| mobile | mesamariposa / rattan-armchair | 0.167 / 0.400 (n=96) → 0.167 / 0.367 (n=96) | 2.584 / 4.257 (n=96) → 2.394 / 3.130 (n=96) | 0.167 / 0.433 (n=96) → 0.167 / 0.400 (n=96) | 0 / 0; 0 / 0 |
| mobile | mesamariposa / rocking-chair | 0.133 / 0.267 (n=96) → 0.067 / 0.267 (n=96) | 2.460 / 3.161 (n=96) → 2.305 / 3.005 (n=96) | 0.167 / 0.267 (n=96) → 0.067 / 0.267 (n=96) | 0 / 0; 0 / 0 |
| mobile | mesamariposa / round-coffee-table | 0.067 / 0.267 (n=96) → 0.133 / 0.300 (n=96) | 2.197 / 2.594 (n=96) → 1.719 / 2.501 (n=96) | 0.067 / 0.267 (n=96) → 0.133 / 0.300 (n=96) | 0 / 0; 0 / 0 |
| mobile | mesamariposa / trestle-table | 0.133 / 0.267 (n=384) → 0.133 / 0.300 (n=384) | 1.124 / 2.466 (n=384) → 1.135 / 2.334 (n=384) | 0.133 / 0.267 (n=384) → 0.133 / 0.333 (n=384) | 0 / 0; 0 / 0 |
| mobile | seraphine / bird-of-paradise | 0.200 / 0.500 (n=96) → 0.167 / 0.367 (n=96) | 1.638 / 2.666 (n=96) → 1.437 / 2.896 (n=96) | 0.200 / 0.533 (n=96) → 0.200 / 0.367 (n=96) | 0 / 0; 0 / 0 |
| mobile | seraphine / ladderback-chair | 0.067 / 0.267 (n=96) → 0.167 / 0.300 (n=96) | 1.738 / 3.060 (n=96) → 1.695 / 2.912 (n=96) | 0.067 / 0.300 (n=96) → 0.167 / 0.300 (n=96) | 0 / 0; 0 / 0 |
| mobile | seraphine / nesting-tables | 0.167 / 0.300 (n=96) → 0.133 / 0.300 (n=96) | 1.907 / 3.694 (n=96) → 1.636 / 2.685 (n=96) | 0.167 / 0.300 (n=96) → 0.133 / 0.300 (n=96) | 0 / 0; 0 / 0 |
| mobile | studio-loft / sleigh-bed | 0.267 / 0.400 (n=96) → 0.267 / 0.433 (n=96) | 1.522 / 3.433 (n=96) → 1.640 / 3.219 (n=96) | 0.267 / 0.400 (n=96) → 0.267 / 0.433 (n=96) | 0 / 0; 0 / 0 |

“Small measured bump” labels a positive median delta ≤0.25 ms; it is a descriptive band, not statistical significance, an acceptance threshold or a source flag. Tail timings and whole-home tradeoffs still need review.

| Profile | Home / model | Unique materials | Unique textures | Selected timing observation | Visual review recorded in evidence |
|---|---|---:|---:|---|---|
| desktop | aurora / barrel-chair | 3 → 3 | 4 → 4 | No recorded GPU median bump (median -0.092 ms, p95 -0.709 ms) | Not recorded |
| desktop | aurora / bird-of-paradise | 2 → 2 | 1 → 1 | Small measured GPU bump; tradeoff review (median +0.154 ms, p95 +0.612 ms) | Not recorded |
| desktop | aurora / nesting-tables | 4 → 4 | 2 → 2 | No recorded GPU median bump (median -0.513 ms, p95 -1.177 ms) | Not recorded |
| desktop | aurora / rattan-armchair | 2 → 2 | 1 → 1 | No recorded GPU median bump; p95 increased (median -0.153 ms, p95 +0.209 ms) | Not recorded |
| desktop | aurora / round-coffee-table | 1 → 1 | 1 → 1 | No recorded GPU median bump; p95 increased (median -0.010 ms, p95 +0.096 ms) | Not recorded |
| desktop | lakecabin / barrel-chair | 3 → 3 | 4 → 4 | Small measured GPU bump; tradeoff review (median +0.180 ms, p95 +0.961 ms) | Not recorded |
| desktop | lakecabin / bird-of-paradise | 2 → 2 | 1 → 1 | Small measured GPU bump; tradeoff review (median +0.045 ms, p95 +0.081 ms) | Not recorded |
| desktop | lakecabin / ladderback-chair | 2 → 2 | 4 → 4 | No recorded GPU median bump (median -0.124 ms, p95 -0.105 ms) | Not recorded |
| desktop | lakecabin / nesting-tables | 4 → 4 | 4 → 4 | No recorded GPU median bump (median -0.102 ms, p95 -0.576 ms) | Not recorded |
| desktop | lakecabin / rocking-chair | 2 → 2 | 4 → 4 | No recorded GPU median bump (median -0.173 ms, p95 -0.518 ms) | Not recorded |
| desktop | lakecabin / round-coffee-table | 1 → 1 | 3 → 3 | No recorded GPU median bump; p95 increased (median -0.489 ms, p95 +0.378 ms) | Not recorded |
| desktop | lakecabin / sleigh-bed | 5 → 5 | 6 → 6 | No recorded GPU median bump; p95 increased (median -0.050 ms, p95 +0.063 ms) | Not recorded |
| desktop | lakecabin / trestle-table | 1 → 1 | 3 → 3 | Small measured GPU bump; tradeoff review (median +0.023 ms, p95 -0.180 ms) | Not recorded |
| desktop | mesamariposa / bird-of-paradise | 2 → 2 | 1 → 1 | No recorded GPU median bump; p95 increased (median -0.067 ms, p95 +0.059 ms) | Not recorded |
| desktop | mesamariposa / canopy-bed | 8 → 8 | 6 → 6 | Small measured GPU bump; tradeoff review (median +0.116 ms, p95 -0.024 ms) | Not recorded |
| desktop | mesamariposa / ladderback-chair | 2 → 2 | 4 → 4 | No recorded GPU median bump; p95 increased (median -0.040 ms, p95 +0.114 ms) | Not recorded |
| desktop | mesamariposa / mission-armchair | 3 → 3 | 5 → 5 | No recorded GPU median bump (median -0.462 ms, p95 -0.273 ms) | Not recorded |
| desktop | mesamariposa / nesting-tables | 4 → 4 | 4 → 4 | No recorded GPU median bump (median -0.496 ms, p95 -0.400 ms) | Not recorded |
| desktop | mesamariposa / rattan-armchair | 2 → 2 | 1 → 1 | Small measured GPU bump; tradeoff review (median +0.019 ms, p95 -0.237 ms) | Not recorded |
| desktop | mesamariposa / rocking-chair | 2 → 2 | 4 → 4 | No recorded GPU median bump (median -0.283 ms, p95 -0.213 ms) | Not recorded |
| desktop | mesamariposa / round-coffee-table | 1 → 1 | 3 → 3 | No recorded GPU median bump (median -0.029 ms, p95 -0.243 ms) | Not recorded |
| desktop | mesamariposa / trestle-table | 1 → 1 | 3 → 3 | No recorded GPU median bump (median -0.179 ms, p95 -0.077 ms) | Not recorded |
| desktop | seraphine / bird-of-paradise | 2 → 2 | 1 → 1 | No recorded GPU median bump; p95 increased (median -0.055 ms, p95 +0.137 ms) | Not recorded |
| desktop | seraphine / ladderback-chair | 2 → 2 | 2 → 2 | Measured GPU bump; review (median +0.327 ms, p95 +0.476 ms) | Not recorded |
| desktop | seraphine / nesting-tables | 4 → 4 | 4 → 4 | No recorded GPU median bump; p95 increased (median -0.207 ms, p95 +0.168 ms) | Not recorded |
| desktop | studio-loft / sleigh-bed | 5 → 5 | 6 → 6 | No recorded GPU median bump (median -0.049 ms, p95 -0.788 ms) | Not recorded |
| mobile | aurora / barrel-chair | 3 → 3 | 4 → 4 | Small measured GPU bump; tradeoff review (median +0.017 ms, p95 -0.455 ms) | Not recorded |
| mobile | aurora / bird-of-paradise | 2 → 2 | 1 → 1 | No recorded GPU median bump (median -0.186 ms, p95 -0.104 ms) | Not recorded |
| mobile | aurora / nesting-tables | 4 → 4 | 2 → 2 | No recorded GPU median bump (median -0.143 ms, p95 -0.935 ms) | Not recorded |
| mobile | aurora / rattan-armchair | 2 → 2 | 1 → 1 | Measured GPU bump; review (median +0.309 ms, p95 +0.163 ms) | Not recorded |
| mobile | aurora / round-coffee-table | 1 → 1 | 1 → 1 | Small measured GPU bump; tradeoff review (median +0.136 ms, p95 +0.265 ms) | Not recorded |
| mobile | lakecabin / barrel-chair | 3 → 3 | 4 → 4 | Small measured GPU bump; tradeoff review (median +0.195 ms, p95 -0.894 ms) | Not recorded |
| mobile | lakecabin / bird-of-paradise | 2 → 2 | 1 → 1 | Small measured GPU bump; tradeoff review (median +0.006 ms, p95 +0.072 ms) | Not recorded |
| mobile | lakecabin / ladderback-chair | 2 → 2 | 4 → 4 | No recorded GPU median bump (median -0.163 ms, p95 -0.834 ms) | Not recorded |
| mobile | lakecabin / nesting-tables | 4 → 4 | 4 → 4 | No recorded GPU median bump (median -0.150 ms, p95 -0.336 ms) | Not recorded |
| mobile | lakecabin / rocking-chair | 2 → 2 | 4 → 4 | No recorded GPU median bump; p95 increased (median -0.065 ms, p95 +0.313 ms) | Not recorded |
| mobile | lakecabin / round-coffee-table | 1 → 1 | 3 → 3 | Small measured GPU bump; tradeoff review (median +0.022 ms, p95 -0.023 ms) | Not recorded |
| mobile | lakecabin / sleigh-bed | 5 → 5 | 6 → 6 | No recorded GPU median bump (median -0.358 ms, p95 -0.383 ms) | Not recorded |
| mobile | lakecabin / trestle-table | 1 → 1 | 3 → 3 | No recorded GPU median bump; p95 increased (median -0.030 ms, p95 +0.182 ms) | Not recorded |
| mobile | mesamariposa / bird-of-paradise | 2 → 2 | 1 → 1 | Small measured GPU bump; tradeoff review (median +0.056 ms, p95 +0.208 ms) | Not recorded |
| mobile | mesamariposa / canopy-bed | 8 → 8 | 6 → 6 | Small measured GPU bump; tradeoff review (median +0.007 ms, p95 +0.093 ms) | Not recorded |
| mobile | mesamariposa / ladderback-chair | 2 → 2 | 4 → 4 | No recorded GPU median bump; p95 increased (median -0.353 ms, p95 +0.093 ms) | Not recorded |
| mobile | mesamariposa / mission-armchair | 3 → 3 | 5 → 5 | No recorded GPU median bump (median -0.116 ms, p95 -0.322 ms) | Not recorded |
| mobile | mesamariposa / nesting-tables | 4 → 4 | 4 → 4 | No recorded GPU median bump (median -0.209 ms, p95 -0.356 ms) | Not recorded |
| mobile | mesamariposa / rattan-armchair | 2 → 2 | 1 → 1 | No recorded GPU median bump (median -0.191 ms, p95 -1.127 ms) | Not recorded |
| mobile | mesamariposa / rocking-chair | 2 → 2 | 4 → 4 | No recorded GPU median bump (median -0.155 ms, p95 -0.156 ms) | Not recorded |
| mobile | mesamariposa / round-coffee-table | 1 → 1 | 3 → 3 | No recorded GPU median bump (median -0.478 ms, p95 -0.093 ms) | Not recorded |
| mobile | mesamariposa / trestle-table | 1 → 1 | 3 → 3 | Small measured GPU bump; tradeoff review (median +0.011 ms, p95 -0.132 ms) | Not recorded |
| mobile | seraphine / bird-of-paradise | 2 → 2 | 1 → 1 | No recorded GPU median bump; p95 increased (median -0.201 ms, p95 +0.230 ms) | Not recorded |
| mobile | seraphine / ladderback-chair | 2 → 2 | 2 → 2 | No recorded GPU median bump (median -0.043 ms, p95 -0.147 ms) | Not recorded |
| mobile | seraphine / nesting-tables | 4 → 4 | 4 → 4 | No recorded GPU median bump (median -0.270 ms, p95 -1.009 ms) | Not recorded |
| mobile | studio-loft / sleigh-bed | 5 → 5 | 6 → 6 | Small measured GPU bump; tradeoff review (median +0.118 ms, p95 -0.215 ms) | Not recorded |

| Profile | Home / model | GPU medians in input order: native → candidate (ms) | Selected raw run |
|---|---|---|---|
| desktop | lakecabin / barrel-chair | 2.449 → 2.853 ; 2.332 → 2.765 ; 1.828 → 2.009 | [input-audits/repeat-1.json](input-audits/repeat-1.json) |
| desktop | lakecabin / bird-of-paradise | 1.603 → 1.592 ; 1.392 → 1.437 | [input-audits/repeat-0.json](input-audits/repeat-0.json) |
| desktop | lakecabin / trestle-table | 1.878 → 2.000 ; 1.828 → 1.851 | [input-audits/repeat-0.json](input-audits/repeat-0.json) |
| desktop | mesamariposa / bird-of-paradise | 1.961 → 1.577 ; 1.143 → 1.076 | [input-audits/repeat-0.json](input-audits/repeat-0.json) |
| desktop | mesamariposa / trestle-table | 1.716 → 1.821 ; 1.652 → 1.473 | [input-audits/repeat-0.json](input-audits/repeat-0.json) |
| mobile | lakecabin / barrel-chair | 2.701 → 2.595 ; 2.432 → 2.725 ; 1.843 → 2.038 | [input-audits/repeat-1.json](input-audits/repeat-1.json) |
| mobile | lakecabin / bird-of-paradise | 1.749 → 1.909 ; 1.143 → 1.148 | [input-audits/repeat-0.json](input-audits/repeat-0.json) |
| mobile | lakecabin / trestle-table | 2.022 → 1.846 ; 1.433 → 1.403 | [input-audits/repeat-0.json](input-audits/repeat-0.json) |
| mobile | mesamariposa / bird-of-paradise | 1.686 → 1.911 ; 1.079 → 1.136 | [input-audits/repeat-0.json](input-audits/repeat-0.json) |
| mobile | mesamariposa / trestle-table | 1.878 → 2.053 ; 1.124 → 1.135 | [input-audits/repeat-0.json](input-audits/repeat-0.json) |

The isolated checks compare native material objects, shader callbacks/keys, uniforms, texture resources, exact-size bounds, matched cameras and retained parts. They do not alone certify visual quality, layout, full-home interactions or source enablement.

Source integration exists in assets/home-sculta.ts. Authored geometry is cooked offline, while native role/UV/colour/tangent transfer is initialization work at runtime. Buffer reductions do not establish a startup/load improvement. Where recorded below, surface/setup ms includes the native enrichment pass and candidate integration; it is not a separately measured UV-transfer time or total page-load time.

[Raw full-home scene report (lossless gzip)](scenes/audit.json.gz). These are the supplied views and checks only; no missing interaction/layout gate is inferred from pass status or screenshots.

| Home / profile | Matched scene gates | Timings measured | Recorded story/Core interactions | Layout gate | Current house hash | Observed / verified actual source placements |
|---|---|---|---|---|---|---:|
| lakecabin / desktop | True | True | True | False | True | 19 / 19 |
| mesamariposa / desktop | True | True | True | False | True | 27 / 27 |
| aurora / desktop | True | True | True | False | True | 11 / 11 |
| seraphine / desktop | True | True | True | False | True | 7 / 7 |
| studio-loft / desktop | True | True | True | False | True | 1 / 1 |
| lakecabin / mobile | True | True | True | False | True | 19 / 19 |
| mesamariposa / mobile | True | True | True | False | True | 27 / 27 |
| aurora / mobile | True | True | True | False | True | 11 / 11 |
| seraphine / mobile | True | True | True | False | True | 7 / 7 |
| studio-loft / mobile | True | True | True | False | True | 1 / 1 |

| Home / profile / view | Scene buffer KiB | Scene renderer calls | Materials | Textures | Actual buffer pixels | CPU median / p95 | GPU median / p95 | Surface/setup ms | Model setup ms |
|---|---:|---:|---:|---:|---|---:|---:|---:|---:|
| lakecabin / desktop / core | 11503.3 → 10973.9 | 907 → 907 | 699 → 699 | 94 → 94 | 1440×900 → 1440×900 | 4.400 / 5.300 (n=48) → 4.600 / 9.500 (n=48) | 21.659 / 26.222 (n=48) → 24.323 / 28.230 (n=48) | 717.0 → 991.5 | 0.0 → 290.6 |
| lakecabin / desktop / story | 11503.3 → 10973.9 | 765 → 765 | 699 → 699 | 94 → 94 | 1440×900 → 1440×900 | 4.100 / 5.000 (n=48) → 3.800 / 4.900 (n=48) | 17.940 / 23.601 (n=48) → 19.512 / 24.603 (n=48) | 717.0 → 991.5 | 0.0 → 290.6 |
| mesamariposa / desktop / core | 17243.3 → 16511.2 | 1307 → 1307 | 970 → 976 | 176 → 176 | 1440×900 → 1440×900 | 5.900 / 6.900 (n=48) → 6.000 / 7.000 (n=48) | 24.404 / 28.478 (n=48) → 25.262 / 29.196 (n=48) | 824.5 → 1301.9 | 0.0 → 448.0 |
| mesamariposa / desktop / story | 17243.0 → 16510.9 | 2175 → 2175 | 969 → 975 | 176 → 176 | 1440×900 → 1440×900 | 10.800 / 139.000 (n=48) → 10.700 / 98.000 (n=48) | 32.625 / 34.735 (n=48) → 33.648 / 36.369 (n=48) | 824.5 → 1301.9 | 0.0 → 448.0 |
| aurora / desktop / core | 18294.9 → 17976.2 | 1571 → 1571 | 968 → 969 | 174 → 174 | 1440×900 → 1440×900 | 7.300 / 8.600 (n=48) → 6.900 / 7.900 (n=48) | 26.490 / 29.501 (n=48) → 26.925 / 29.603 (n=48) | 1129.1 → 1205.5 | 0.0 → 188.4 |
| aurora / desktop / story | 18294.9 → 17976.2 | 1390 → 1390 | 968 → 969 | 174 → 174 | 1440×900 → 1440×900 | 6.600 / 7.300 (n=48) → 5.900 / 12.500 (n=48) | 30.168 / 31.623 (n=48) → 31.723 / 34.399 (n=48) | 1129.1 → 1205.5 | 0.0 → 188.4 |
| seraphine / desktop / core | 23890.7 → 23801.0 | 1361 → 1361 | 1030 → 1031 | 203 → 203 | 1440×900 → 1440×900 | 6.300 / 13.100 (n=48) → 5.900 / 7.200 (n=48) | 30.456 / 34.586 (n=48) → 32.372 / 32.907 (n=48) | 1025.6 → 1088.6 | 0.0 → 73.8 |
| seraphine / desktop / story | 23890.7 → 23801.0 | 1576 → 1576 | 1030 → 1031 | 203 → 203 | 1440×900 → 1440×900 | 7.300 / 8.700 (n=48) → 7.300 / 9.700 (n=48) | 32.700 / 34.076 (n=48) → 33.732 / 35.749 (n=48) | 1025.6 → 1088.6 | 0.0 → 73.8 |
| studio-loft / desktop / core | 22830.3 → 22780.1 | 785 → 785 | 485 → 486 | 114 → 114 | 1440×900 → 1440×900 | 3.800 / 6.800 (n=48) → 3.500 / 4.200 (n=48) | 24.261 / 28.205 (n=48) → 23.814 / 28.278 (n=48) | 479.7 → 495.0 | 0.0 → 16.3 |
| studio-loft / desktop / story | 22830.3 → 22780.1 | 695 → 695 | 485 → 486 | 114 → 114 | 1440×900 → 1440×900 | 3.700 / 4.100 (n=48) → 3.600 / 5.900 (n=48) | 19.277 / 24.207 (n=48) → 19.837 / 25.137 (n=48) | 479.7 → 495.0 | 0.0 → 16.3 |
| lakecabin / mobile / core | 11503.3 → 10973.9 | 895 → 895 | 699 → 699 | 94 → 94 | 780×1688 → 780×1688 | 17.400 / 24.900 (n=48) → 16.600 / 18.700 (n=48) | 18.118 / 21.188 (n=48) → 18.447 / 21.808 (n=48) | 2471.9 → 3350.5 | 0.0 → 984.2 |
| lakecabin / mobile / story | 11503.3 → 10973.9 | 738 → 738 | 699 → 699 | 94 → 94 | 780×1688 → 780×1688 | 14.100 / 16.200 (n=48) → 14.200 / 16.100 (n=48) | 15.974 / 19.833 (n=48) → 16.768 / 21.455 (n=48) | 2471.9 → 3350.5 | 0.0 → 984.2 |
| mesamariposa / mobile / core | 17243.3 → 16511.2 | 1292 → 1292 | 970 → 976 | 176 → 176 | 780×1688 → 780×1688 | 21.300 / 23.600 (n=48) → 22.400 / 26.600 (n=48) | 13.405 / 17.179 (n=48) → 14.215 / 19.215 (n=48) | 3238.9 → 4852.3 | 0.0 → 1543.6 |
| mesamariposa / mobile / story | 17243.0 → 16510.9 | 1419 → 1419 | 969 → 975 | 176 → 176 | 780×1688 → 780×1688 | 28.100 / 37.100 (n=48) → 29.300 / 32.300 (n=48) | 21.870 / 30.565 (n=48) → 23.326 / 30.868 (n=48) | 3238.9 → 4852.3 | 0.0 → 1543.6 |
| aurora / mobile / core | 18294.9 → 17976.2 | 1403 → 1403 | 968 → 969 | 174 → 174 | 780×1688 → 780×1688 | 24.700 / 28.400 (n=48) → 25.600 / 29.800 (n=48) | 19.065 / 26.552 (n=48) → 20.705 / 26.692 (n=48) | 3966.3 → 4576.1 | 0.0 → 584.0 |
| aurora / mobile / story | 18294.9 → 17976.2 | 1297 → 1297 | 968 → 969 | 174 → 174 | 780×1688 → 780×1688 | 22.400 / 24.400 (n=48) → 24.500 / 28.300 (n=48) | 23.732 / 27.079 (n=48) → 22.520 / 27.021 (n=48) | 3966.3 → 4576.1 | 0.0 → 584.0 |
| seraphine / mobile / core | 23890.7 → 23801.0 | 1335 → 1335 | 1030 → 1031 | 203 → 203 | 780×1688 → 780×1688 | 28.100 / 35.600 (n=48) → 23.600 / 26.000 (n=48) | 24.990 / 30.439 (n=48) → 25.671 / 28.419 (n=48) | 3653.6 → 4075.9 | 0.0 → 294.8 |
| seraphine / mobile / story | 23890.7 → 23801.0 | 1256 → 1256 | 1030 → 1031 | 203 → 203 | 780×1688 → 780×1688 | 23.800 / 26.400 (n=48) → 23.600 / 28.100 (n=48) | 27.602 / 30.601 (n=48) → 26.966 / 30.355 (n=48) | 3653.6 → 4075.9 | 0.0 → 294.8 |
| studio-loft / mobile / core | 22830.3 → 22780.1 | 755 → 755 | 485 → 486 | 114 → 114 | 780×1688 → 780×1688 | 15.700 / 18.900 (n=48) → 14.700 / 16.700 (n=48) | 15.683 / 20.241 (n=48) → 16.463 / 21.849 (n=48) | 1554.9 → 1817.5 | 0.0 → 60.5 |
| studio-loft / mobile / story | 22830.3 → 22780.1 | 654 → 654 | 485 → 486 | 114 → 114 | 780×1688 → 780×1688 | 14.200 / 16.200 (n=48) → 13.200 / 15.000 (n=48) | 11.233 / 15.210 (n=48) → 10.455 / 17.304 (n=48) | 1554.9 → 1817.5 | 0.0 → 60.5 |

Scene buffer bytes inventory the visible geometry at each recorded view, not every loaded GPU buffer. Verified actual source placement counts require timed, matched full-home evidence, current HouseSpec/source hashes, complete per-type replacement counts and supplied isolated material checks. Flag declarations alone are never counted as measured placements. Scene material/texture counts are resource counts; they are not a new proof of full-scene identity or slider/focus behavior.

- [layout-final.md](scenes/references/37381f95c637-layout-final.md)
- [floorplans-final.md](scenes/references/feb96b2b9bdd-floorplans-final.md)

This reporter never changes sourceEnabled or productionEnabled, model/source manifests, source modules or the website. Production remains disabled. Desktop notes/UI feedback are preserved; previous generated evidence is archived so older notes can be matched to their evidence.

## aurora · barrel-chair · desktop

Buffers KiB 142.4 → 38.0; asset draws 3 → 3; No recorded GPU median bump (median -0.092 ms, p95 -0.709 ms)

| Native | Candidate |
|---|---|
| ![Native](renders/assets-1/desktop-aurora-barrel-chair-native.png) | ![Candidate](renders/assets-1/desktop-aurora-barrel-chair-sculta.png) |

## aurora · bird-of-paradise · desktop

Buffers KiB 28.2 → 24.4; asset draws 2 → 2; Small measured GPU bump; tradeoff review (median +0.154 ms, p95 +0.612 ms)

| Native | Candidate |
|---|---|
| ![Native](renders/assets-1/desktop-aurora-bird-of-paradise-native.png) | ![Candidate](renders/assets-1/desktop-aurora-bird-of-paradise-sculta.png) |

## aurora · nesting-tables · desktop

Buffers KiB 52.9 → 47.2; asset draws 4 → 4; No recorded GPU median bump (median -0.513 ms, p95 -1.177 ms)

| Native | Candidate |
|---|---|
| ![Native](renders/assets-1/desktop-aurora-nesting-tables-native.png) | ![Candidate](renders/assets-1/desktop-aurora-nesting-tables-sculta.png) |

## aurora · rattan-armchair · desktop

Buffers KiB 196.7 → 112.7; asset draws 2 → 2; No recorded GPU median bump; p95 increased (median -0.153 ms, p95 +0.209 ms)

| Native | Candidate |
|---|---|
| ![Native](renders/assets-1/desktop-aurora-rattan-armchair-native.png) | ![Candidate](renders/assets-1/desktop-aurora-rattan-armchair-sculta.png) |

## aurora · round-coffee-table · desktop

Buffers KiB 67.6 → 59.7; asset draws 1 → 1; No recorded GPU median bump; p95 increased (median -0.010 ms, p95 +0.096 ms)

| Native | Candidate |
|---|---|
| ![Native](renders/assets-1/desktop-aurora-round-coffee-table-native.png) | ![Candidate](renders/assets-1/desktop-aurora-round-coffee-table-sculta.png) |

## lakecabin · barrel-chair · desktop

Buffers KiB 142.4 → 38.0; asset draws 3 → 3; Small measured GPU bump; tradeoff review (median +0.180 ms, p95 +0.961 ms)

| Native | Candidate |
|---|---|
| ![Native](renders/repeat-1/desktop-lakecabin-barrel-chair-native.png) | ![Candidate](renders/repeat-1/desktop-lakecabin-barrel-chair-sculta.png) |

## lakecabin · bird-of-paradise · desktop

Buffers KiB 30.0 → 25.6; asset draws 2 → 2; Small measured GPU bump; tradeoff review (median +0.045 ms, p95 +0.081 ms)

| Native | Candidate |
|---|---|
| ![Native](renders/assets-0/desktop-lakecabin-bird-of-paradise-native.png) | ![Candidate](renders/assets-0/desktop-lakecabin-bird-of-paradise-sculta.png) |

## lakecabin · ladderback-chair · desktop

Buffers KiB 49.7 → 22.0; asset draws 2 → 2; No recorded GPU median bump (median -0.124 ms, p95 -0.105 ms)

| Native | Candidate |
|---|---|
| ![Native](renders/assets-0/desktop-lakecabin-ladderback-chair-native.png) | ![Candidate](renders/assets-0/desktop-lakecabin-ladderback-chair-sculta.png) |

## lakecabin · nesting-tables · desktop

Buffers KiB 48.4 → 44.4; asset draws 4 → 4; No recorded GPU median bump (median -0.102 ms, p95 -0.576 ms)

| Native | Candidate |
|---|---|
| ![Native](renders/assets-0/desktop-lakecabin-nesting-tables-native.png) | ![Candidate](renders/assets-0/desktop-lakecabin-nesting-tables-sculta.png) |

## lakecabin · rocking-chair · desktop

Buffers KiB 101.9 → 57.6; asset draws 2 → 2; No recorded GPU median bump (median -0.173 ms, p95 -0.518 ms)

| Native | Candidate |
|---|---|
| ![Native](renders/assets-0/desktop-lakecabin-rocking-chair-native.png) | ![Candidate](renders/assets-0/desktop-lakecabin-rocking-chair-sculta.png) |

## lakecabin · round-coffee-table · desktop

Buffers KiB 50.4 → 49.7; asset draws 1 → 1; No recorded GPU median bump; p95 increased (median -0.489 ms, p95 +0.378 ms)

| Native | Candidate |
|---|---|
| ![Native](renders/assets-0/desktop-lakecabin-round-coffee-table-native.png) | ![Candidate](renders/assets-0/desktop-lakecabin-round-coffee-table-sculta.png) |

## lakecabin · sleigh-bed · desktop

Buffers KiB 105.2 → 49.7; asset draws 6 → 6; No recorded GPU median bump; p95 increased (median -0.050 ms, p95 +0.063 ms)

| Native | Candidate |
|---|---|
| ![Native](renders/assets-0/desktop-lakecabin-sleigh-bed-native.png) | ![Candidate](renders/assets-0/desktop-lakecabin-sleigh-bed-sculta.png) |

## lakecabin · trestle-table · desktop

Buffers KiB 35.1 → 33.6; asset draws 1 → 1; Small measured GPU bump; tradeoff review (median +0.023 ms, p95 -0.180 ms)

| Native | Candidate |
|---|---|
| ![Native](renders/assets-0/desktop-lakecabin-trestle-table-native.png) | ![Candidate](renders/assets-0/desktop-lakecabin-trestle-table-sculta.png) |

## mesamariposa · bird-of-paradise · desktop

Buffers KiB 29.8 → 25.5; asset draws 2 → 2; No recorded GPU median bump; p95 increased (median -0.067 ms, p95 +0.059 ms)

| Native | Candidate |
|---|---|
| ![Native](renders/assets-0/desktop-mesamariposa-bird-of-paradise-native.png) | ![Candidate](renders/assets-0/desktop-mesamariposa-bird-of-paradise-sculta.png) |

## mesamariposa · canopy-bed · desktop

Buffers KiB 133.2 → 105.4; asset draws 9 → 9; Small measured GPU bump; tradeoff review (median +0.116 ms, p95 -0.024 ms)

| Native | Candidate |
|---|---|
| ![Native](renders/assets-0/desktop-mesamariposa-canopy-bed-native.png) | ![Candidate](renders/assets-0/desktop-mesamariposa-canopy-bed-sculta.png) |

## mesamariposa · ladderback-chair · desktop

Buffers KiB 49.7 → 22.0; asset draws 2 → 2; No recorded GPU median bump; p95 increased (median -0.040 ms, p95 +0.114 ms)

| Native | Candidate |
|---|---|
| ![Native](renders/assets-0/desktop-mesamariposa-ladderback-chair-native.png) | ![Candidate](renders/assets-0/desktop-mesamariposa-ladderback-chair-sculta.png) |

## mesamariposa · mission-armchair · desktop

Buffers KiB 113.3 → 64.8; asset draws 3 → 3; No recorded GPU median bump (median -0.462 ms, p95 -0.273 ms)

| Native | Candidate |
|---|---|
| ![Native](renders/assets-0/desktop-mesamariposa-mission-armchair-native.png) | ![Candidate](renders/assets-0/desktop-mesamariposa-mission-armchair-sculta.png) |

## mesamariposa · nesting-tables · desktop

Buffers KiB 48.4 → 44.4; asset draws 4 → 4; No recorded GPU median bump (median -0.496 ms, p95 -0.400 ms)

| Native | Candidate |
|---|---|
| ![Native](renders/assets-0/desktop-mesamariposa-nesting-tables-native.png) | ![Candidate](renders/assets-0/desktop-mesamariposa-nesting-tables-sculta.png) |

## mesamariposa · rattan-armchair · desktop

Buffers KiB 196.7 → 112.7; asset draws 2 → 2; Small measured GPU bump; tradeoff review (median +0.019 ms, p95 -0.237 ms)

| Native | Candidate |
|---|---|
| ![Native](renders/assets-0/desktop-mesamariposa-rattan-armchair-native.png) | ![Candidate](renders/assets-0/desktop-mesamariposa-rattan-armchair-sculta.png) |

## mesamariposa · rocking-chair · desktop

Buffers KiB 101.9 → 57.6; asset draws 2 → 2; No recorded GPU median bump (median -0.283 ms, p95 -0.213 ms)

| Native | Candidate |
|---|---|
| ![Native](renders/assets-0/desktop-mesamariposa-rocking-chair-native.png) | ![Candidate](renders/assets-0/desktop-mesamariposa-rocking-chair-sculta.png) |

## mesamariposa · round-coffee-table · desktop

Buffers KiB 50.4 → 47.1; asset draws 1 → 1; No recorded GPU median bump (median -0.029 ms, p95 -0.243 ms)

| Native | Candidate |
|---|---|
| ![Native](renders/assets-0/desktop-mesamariposa-round-coffee-table-native.png) | ![Candidate](renders/assets-0/desktop-mesamariposa-round-coffee-table-sculta.png) |

## mesamariposa · trestle-table · desktop

Buffers KiB 35.1 → 33.7; asset draws 1 → 1; No recorded GPU median bump (median -0.179 ms, p95 -0.077 ms)

| Native | Candidate |
|---|---|
| ![Native](renders/assets-0/desktop-mesamariposa-trestle-table-native.png) | ![Candidate](renders/assets-0/desktop-mesamariposa-trestle-table-sculta.png) |

## seraphine · bird-of-paradise · desktop

Buffers KiB 29.2 → 24.4; asset draws 2 → 2; No recorded GPU median bump; p95 increased (median -0.055 ms, p95 +0.137 ms)

| Native | Candidate |
|---|---|
| ![Native](renders/assets-1/desktop-seraphine-bird-of-paradise-native.png) | ![Candidate](renders/assets-1/desktop-seraphine-bird-of-paradise-sculta.png) |

## seraphine · ladderback-chair · desktop

Buffers KiB 64.7 → 31.5; asset draws 2 → 2; Measured GPU bump; review (median +0.327 ms, p95 +0.476 ms)

| Native | Candidate |
|---|---|
| ![Native](renders/assets-1/desktop-seraphine-ladderback-chair-native.png) | ![Candidate](renders/assets-1/desktop-seraphine-ladderback-chair-sculta.png) |

## seraphine · nesting-tables · desktop

Buffers KiB 48.4 → 44.4; asset draws 4 → 4; No recorded GPU median bump; p95 increased (median -0.207 ms, p95 +0.168 ms)

| Native | Candidate |
|---|---|
| ![Native](renders/assets-1/desktop-seraphine-nesting-tables-native.png) | ![Candidate](renders/assets-1/desktop-seraphine-nesting-tables-sculta.png) |

## studio-loft · sleigh-bed · desktop

Buffers KiB 88.7 → 38.4; asset draws 6 → 6; No recorded GPU median bump (median -0.049 ms, p95 -0.788 ms)

| Native | Candidate |
|---|---|
| ![Native](renders/assets-1/desktop-studio-loft-sleigh-bed-native.png) | ![Candidate](renders/assets-1/desktop-studio-loft-sleigh-bed-sculta.png) |

## aurora · barrel-chair · mobile

Buffers KiB 142.4 → 38.0; asset draws 3 → 3; Small measured GPU bump; tradeoff review (median +0.017 ms, p95 -0.455 ms)

| Native | Candidate |
|---|---|
| ![Native](renders/assets-1/mobile-aurora-barrel-chair-native.png) | ![Candidate](renders/assets-1/mobile-aurora-barrel-chair-sculta.png) |

## aurora · bird-of-paradise · mobile

Buffers KiB 28.2 → 24.4; asset draws 2 → 2; No recorded GPU median bump (median -0.186 ms, p95 -0.104 ms)

| Native | Candidate |
|---|---|
| ![Native](renders/assets-1/mobile-aurora-bird-of-paradise-native.png) | ![Candidate](renders/assets-1/mobile-aurora-bird-of-paradise-sculta.png) |

## aurora · nesting-tables · mobile

Buffers KiB 52.9 → 47.2; asset draws 4 → 4; No recorded GPU median bump (median -0.143 ms, p95 -0.935 ms)

| Native | Candidate |
|---|---|
| ![Native](renders/assets-1/mobile-aurora-nesting-tables-native.png) | ![Candidate](renders/assets-1/mobile-aurora-nesting-tables-sculta.png) |

## aurora · rattan-armchair · mobile

Buffers KiB 196.7 → 112.7; asset draws 2 → 2; Measured GPU bump; review (median +0.309 ms, p95 +0.163 ms)

| Native | Candidate |
|---|---|
| ![Native](renders/assets-1/mobile-aurora-rattan-armchair-native.png) | ![Candidate](renders/assets-1/mobile-aurora-rattan-armchair-sculta.png) |

## aurora · round-coffee-table · mobile

Buffers KiB 67.6 → 59.7; asset draws 1 → 1; Small measured GPU bump; tradeoff review (median +0.136 ms, p95 +0.265 ms)

| Native | Candidate |
|---|---|
| ![Native](renders/assets-1/mobile-aurora-round-coffee-table-native.png) | ![Candidate](renders/assets-1/mobile-aurora-round-coffee-table-sculta.png) |

## lakecabin · barrel-chair · mobile

Buffers KiB 142.4 → 38.0; asset draws 3 → 3; Small measured GPU bump; tradeoff review (median +0.195 ms, p95 -0.894 ms)

| Native | Candidate |
|---|---|
| ![Native](renders/repeat-1/mobile-lakecabin-barrel-chair-native.png) | ![Candidate](renders/repeat-1/mobile-lakecabin-barrel-chair-sculta.png) |

## lakecabin · bird-of-paradise · mobile

Buffers KiB 30.0 → 25.6; asset draws 2 → 2; Small measured GPU bump; tradeoff review (median +0.006 ms, p95 +0.072 ms)

| Native | Candidate |
|---|---|
| ![Native](renders/assets-0/mobile-lakecabin-bird-of-paradise-native.png) | ![Candidate](renders/assets-0/mobile-lakecabin-bird-of-paradise-sculta.png) |

## lakecabin · ladderback-chair · mobile

Buffers KiB 49.7 → 22.0; asset draws 2 → 2; No recorded GPU median bump (median -0.163 ms, p95 -0.834 ms)

| Native | Candidate |
|---|---|
| ![Native](renders/assets-0/mobile-lakecabin-ladderback-chair-native.png) | ![Candidate](renders/assets-0/mobile-lakecabin-ladderback-chair-sculta.png) |

## lakecabin · nesting-tables · mobile

Buffers KiB 48.4 → 44.4; asset draws 4 → 4; No recorded GPU median bump (median -0.150 ms, p95 -0.336 ms)

| Native | Candidate |
|---|---|
| ![Native](renders/assets-0/mobile-lakecabin-nesting-tables-native.png) | ![Candidate](renders/assets-0/mobile-lakecabin-nesting-tables-sculta.png) |

## lakecabin · rocking-chair · mobile

Buffers KiB 101.9 → 57.6; asset draws 2 → 2; No recorded GPU median bump; p95 increased (median -0.065 ms, p95 +0.313 ms)

| Native | Candidate |
|---|---|
| ![Native](renders/assets-0/mobile-lakecabin-rocking-chair-native.png) | ![Candidate](renders/assets-0/mobile-lakecabin-rocking-chair-sculta.png) |

## lakecabin · round-coffee-table · mobile

Buffers KiB 50.4 → 49.7; asset draws 1 → 1; Small measured GPU bump; tradeoff review (median +0.022 ms, p95 -0.023 ms)

| Native | Candidate |
|---|---|
| ![Native](renders/assets-0/mobile-lakecabin-round-coffee-table-native.png) | ![Candidate](renders/assets-0/mobile-lakecabin-round-coffee-table-sculta.png) |

## lakecabin · sleigh-bed · mobile

Buffers KiB 105.2 → 49.7; asset draws 6 → 6; No recorded GPU median bump (median -0.358 ms, p95 -0.383 ms)

| Native | Candidate |
|---|---|
| ![Native](renders/assets-0/mobile-lakecabin-sleigh-bed-native.png) | ![Candidate](renders/assets-0/mobile-lakecabin-sleigh-bed-sculta.png) |

## lakecabin · trestle-table · mobile

Buffers KiB 35.1 → 33.6; asset draws 1 → 1; No recorded GPU median bump; p95 increased (median -0.030 ms, p95 +0.182 ms)

| Native | Candidate |
|---|---|
| ![Native](renders/assets-0/mobile-lakecabin-trestle-table-native.png) | ![Candidate](renders/assets-0/mobile-lakecabin-trestle-table-sculta.png) |

## mesamariposa · bird-of-paradise · mobile

Buffers KiB 29.8 → 25.5; asset draws 2 → 2; Small measured GPU bump; tradeoff review (median +0.056 ms, p95 +0.208 ms)

| Native | Candidate |
|---|---|
| ![Native](renders/assets-0/mobile-mesamariposa-bird-of-paradise-native.png) | ![Candidate](renders/assets-0/mobile-mesamariposa-bird-of-paradise-sculta.png) |

## mesamariposa · canopy-bed · mobile

Buffers KiB 133.2 → 105.4; asset draws 9 → 9; Small measured GPU bump; tradeoff review (median +0.007 ms, p95 +0.093 ms)

| Native | Candidate |
|---|---|
| ![Native](renders/assets-0/mobile-mesamariposa-canopy-bed-native.png) | ![Candidate](renders/assets-0/mobile-mesamariposa-canopy-bed-sculta.png) |

## mesamariposa · ladderback-chair · mobile

Buffers KiB 49.7 → 22.0; asset draws 2 → 2; No recorded GPU median bump; p95 increased (median -0.353 ms, p95 +0.093 ms)

| Native | Candidate |
|---|---|
| ![Native](renders/assets-0/mobile-mesamariposa-ladderback-chair-native.png) | ![Candidate](renders/assets-0/mobile-mesamariposa-ladderback-chair-sculta.png) |

## mesamariposa · mission-armchair · mobile

Buffers KiB 113.3 → 64.8; asset draws 3 → 3; No recorded GPU median bump (median -0.116 ms, p95 -0.322 ms)

| Native | Candidate |
|---|---|
| ![Native](renders/assets-0/mobile-mesamariposa-mission-armchair-native.png) | ![Candidate](renders/assets-0/mobile-mesamariposa-mission-armchair-sculta.png) |

## mesamariposa · nesting-tables · mobile

Buffers KiB 48.4 → 44.4; asset draws 4 → 4; No recorded GPU median bump (median -0.209 ms, p95 -0.356 ms)

| Native | Candidate |
|---|---|
| ![Native](renders/assets-0/mobile-mesamariposa-nesting-tables-native.png) | ![Candidate](renders/assets-0/mobile-mesamariposa-nesting-tables-sculta.png) |

## mesamariposa · rattan-armchair · mobile

Buffers KiB 196.7 → 112.7; asset draws 2 → 2; No recorded GPU median bump (median -0.191 ms, p95 -1.127 ms)

| Native | Candidate |
|---|---|
| ![Native](renders/assets-0/mobile-mesamariposa-rattan-armchair-native.png) | ![Candidate](renders/assets-0/mobile-mesamariposa-rattan-armchair-sculta.png) |

## mesamariposa · rocking-chair · mobile

Buffers KiB 101.9 → 57.6; asset draws 2 → 2; No recorded GPU median bump (median -0.155 ms, p95 -0.156 ms)

| Native | Candidate |
|---|---|
| ![Native](renders/assets-0/mobile-mesamariposa-rocking-chair-native.png) | ![Candidate](renders/assets-0/mobile-mesamariposa-rocking-chair-sculta.png) |

## mesamariposa · round-coffee-table · mobile

Buffers KiB 50.4 → 47.1; asset draws 1 → 1; No recorded GPU median bump (median -0.478 ms, p95 -0.093 ms)

| Native | Candidate |
|---|---|
| ![Native](renders/assets-0/mobile-mesamariposa-round-coffee-table-native.png) | ![Candidate](renders/assets-0/mobile-mesamariposa-round-coffee-table-sculta.png) |

## mesamariposa · trestle-table · mobile

Buffers KiB 35.1 → 33.7; asset draws 1 → 1; Small measured GPU bump; tradeoff review (median +0.011 ms, p95 -0.132 ms)

| Native | Candidate |
|---|---|
| ![Native](renders/assets-0/mobile-mesamariposa-trestle-table-native.png) | ![Candidate](renders/assets-0/mobile-mesamariposa-trestle-table-sculta.png) |

## seraphine · bird-of-paradise · mobile

Buffers KiB 29.2 → 24.4; asset draws 2 → 2; No recorded GPU median bump; p95 increased (median -0.201 ms, p95 +0.230 ms)

| Native | Candidate |
|---|---|
| ![Native](renders/assets-1/mobile-seraphine-bird-of-paradise-native.png) | ![Candidate](renders/assets-1/mobile-seraphine-bird-of-paradise-sculta.png) |

## seraphine · ladderback-chair · mobile

Buffers KiB 64.7 → 31.5; asset draws 2 → 2; No recorded GPU median bump (median -0.043 ms, p95 -0.147 ms)

| Native | Candidate |
|---|---|
| ![Native](renders/assets-1/mobile-seraphine-ladderback-chair-native.png) | ![Candidate](renders/assets-1/mobile-seraphine-ladderback-chair-sculta.png) |

## seraphine · nesting-tables · mobile

Buffers KiB 48.4 → 44.4; asset draws 4 → 4; No recorded GPU median bump (median -0.270 ms, p95 -1.009 ms)

| Native | Candidate |
|---|---|
| ![Native](renders/assets-1/mobile-seraphine-nesting-tables-native.png) | ![Candidate](renders/assets-1/mobile-seraphine-nesting-tables-sculta.png) |

## studio-loft · sleigh-bed · mobile

Buffers KiB 88.7 → 38.4; asset draws 6 → 6; Small measured GPU bump; tradeoff review (median +0.118 ms, p95 -0.215 ms)

| Native | Candidate |
|---|---|
| ![Native](renders/assets-1/mobile-studio-loft-sleigh-bed-native.png) | ![Candidate](renders/assets-1/mobile-studio-loft-sleigh-bed-sculta.png) |
