# Furniture finish: five featured homes

[Open the material review](http://127.0.0.1:8938/reference/design/featured-surfaces-2026-12-20/materials.html) · [Before/after gallery](index.html) · [Full impact and raw measurements](impact.md)

**Zero unfinished eligible furniture parts across all five homes. All 20 desktop/mobile GPU view checks and all 60 full-scene render captures pass.**

| Home | Beveled meshes, prior → updated | Authored soft/curved meshes | Unfinished hard parts | Desktop GPU ms, baseline → updated | Mobile GPU ms, baseline → updated |
|---|---:|---:|---:|---:|---:|
| Lake Cabin | 240 → 339 | 26 | 0 | 15.54 → 15.88 | 11.87 → 12.17 |
| Aurora Villa | 458 → 717 | 26 | 0 | 24.49 → 26.02 | 20.23 → 20.97 |
| Winthrop Farmhouse | 932 → 1204 | 80 | 0 | 25.94 → 26.52 | 22.19 → 22.18 |
| Warehouse Loft | 126 → 198 | 13 | 0 | 18.15 → 19.75 | 13.44 → 13.78 |
| Villa Mesa Mariposa | 453 → 645 | 47 | 0 | 20.06 → 20.78 | 12.71 → 12.95 |

Timing uses the unchanged primary walkthrough camera and the complete viewer pipeline. The timing baseline is `?surfaces=0`; furniture detail photos compare the previous textured build with the completed bevels. Mesh-count changes also correct landscape objects previously mistaken for furniture. Mobile is 390 × 844, DPR 2 and 4× CPU throttling on the host GPU, rather than a physical-phone measurement.

| Home | Desktop Core/furniture GPU ms, baseline → updated | Mobile Core/furniture GPU ms, baseline → updated |
|---|---:|---:|
| Lake Cabin | 18.66 → 19.66 | 16.41 → 17.06 |
| Aurora Villa | 22.17 → 23.51 | 22.66 → 22.69 |
| Winthrop Farmhouse | 25.50 → 26.29 | 22.97 → 23.20 |
| Warehouse Loft | 18.92 → 19.98 | 17.28 → 17.43 |
| Villa Mesa Mariposa | 20.39 → 21.35 | 16.31 → 16.29 |

| Home | One-time surface setup, desktop / mobile seconds | Added geometry including UV/frame attributes | Added live surface-texture formats |
|---|---:|---:|---:|
| Lake Cabin | 0.67 / 2.42 | 4.20 MiB | 1.25 MiB |
| Aurora Villa | 0.97 / 3.99 | 8.27 MiB | 1.25 MiB |
| Winthrop Farmhouse | 0.96 / 3.95 | 10.12 MiB | 1.42 MiB |
| Warehouse Loft | 0.44 / 1.79 | 7.28 MiB | 1.25 MiB |
| Villa Mesa Mariposa | 0.82 / 3.08 | 6.63 MiB | 1.25 MiB |

Setup is one-time surface generation, not full load time. Texture bytes estimate live formats including mip levels; geometry bytes already include UVs and normal frames. These resource deltas use the unupgraded baseline.

The unchanged per-view GPU allowance is the greater of 1.5 ms or 15% overhead. Each version/view has 120 timer-query samples in balanced ABBAABBA order. Cameras, drawing buffers, lighting, shadows and postprocessing match.

Cylinder and frustum rims, open lampshade lips, half-round cut edges, compound frames, tube ends, rocking-chair runners and tray/vessel rims receive physical fillets. Sampled cushions, cloth and soft bodies retain their authored geometry. Chair openings and hollow vessels remain open; concave floor/wall assembly joins remain intentional seams. Authored UV0 survives; generated colour, normal and roughness share physical coordinates.

Review assets: **60 full-scene captures (30 before/after pairs), 40 furniture studio captures (20 pairs) and 20 material macros**. The studio images use actual home assets under matched lighting. The material sliders, saves/import/export and tour interactions pass across ten desktop/mobile cases each. **224 CPU checks and TypeScript pass.**

[Furniture image folder](renders/furniture-details/) · [Latest full-scene renders](renders/furniture-final/) · [Material macros](renders/material-details/) · [Verification](checks.json)
