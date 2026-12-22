# Barrel chair: strict geometry and raw-normal audit

**Status:** ready for the parent's canonical material render. The repository `assets/models/home-sculta/barrel-chair.sculta` remains unchanged, as requested after the parent identified triangle-local surface tangents in the adapter. The rounded candidate is saved at `/tmp/ci-home-models-fix-20261222/barrel-candidate.sculta`, with its strict GLB beside it. Do not treat either the tangent hypothesis or the new crown as visually accepted before that render.

Only this audit was added to the repository. No manifest, studio, generator, other source, global derived file, material, map, or shader was edited. No website build, GPU process, or browser was launched. Evaluation/export used the installed **Sculta 0.4.7 npm/WASM CLI**, always with `--strict --scene`; no permissive evaluation or approximate Boolean was accepted.

## Finding: the existing flat cap has correct raw normals

Inspected the supplied `renders/desktop-lakecabin-barrel-chair-sculta.png` and its native counterpart without rendering. The candidate image has triangular rim artifacts; that image alone does not identify their cause.

A fresh strict export of the unchanged source contains **32 horizontal upper-rim triangles**. After applying the export undo **Rx(+90 degrees) exactly once**, every one of their 96 corner normals is exactly `(0, 1, 0)`. Their maximum face/corner normal deviation is **0 degrees**. All shell normals are finite and unit length within **2.906e-8**, all corner/face dot products are positive, and the shell's maximum face/corner normal deviation is **7.500017 degrees**. No malformed or tilted flat-cap normal was found in the raw Sculta GLB.

This is consistent with the parent's adapter finding: generating a separate tangent frame per nonindexed triangle can produce TBN seams even when the input normals are correct. A cap-normal override cannot repair a tangent discontinuity. The parent's weld-before-indexed-tangents patch needs the actual native-material comparison. This audit did not change or independently execute that adapter.

## Strict topology: source polygons and exported triangles

`E` in the source table counts polygon edges; `E` in the GLB table counts triangulated edges after welding positions to 1e-7 m. These are deliberately separate measurements. Sculta's `faces` is not a triangle count for the revolved cushion and plinth.

| Recipe / role | Source V | Source E | Source faces | Source triangles | Source volume, m3 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Existing / fabric_shell | 252 | 750 | 500 | 500 | 0.176135497325244 |
| Rounded / fabric_shell | 235 | 699 | 466 | 466 | 0.174791459201901 |
| Either / fabric_cushion | 114 | 252 | 140 | 224 | 0.020285230860392 |
| Either / wood | 86 | 196 | 112 | 168 | 0.028856968064771 |

Every source role has **one connected component, Euler characteristic 2, genus 0, watertight true, consistent winding true, and zero nonmanifold edges/vertices, boundary edges, degenerate faces, and NaN vertices**. Both complete evaluations report `boolean_approximate: false` and `warnings: []`.

| Recipe / role | GLB attribute vertices | Welded V | GLB E | GLB triangles |
| --- | ---: | ---: | ---: | ---: |
| Existing / fabric_shell | 532 | 252 | 750 | 500 |
| Rounded / fabric_shell | 336 | 235 | 699 | 466 |
| Either / fabric_cushion | 170 | 114 | 336 | 224 |
| Either / wood | 170 | 86 | 252 | 168 |
| **Existing total** | **872** | **452** | **1338** | **892** |
| **Rounded total** | **676** | **435** | **1287** | **858** |

Independent GLB checks verify that every welded edge belongs to exactly two oppositely oriented triangles. All three exported components have Euler characteristic 2, positive signed volume, valid indices, no degenerate triangles, and finite unit normals. Exported node topology proofs agree with those checks.

Both GLBs contain **3 mesh primitives / semantic groups** named exactly `fabric_shell`, `fabric_cushion`, and `wood`. Neither GLB defines a glTF material; the existing adapter supplies the actual native material objects. The rounded candidate adds no colors, UVs, textures, or shader attributes.

The rounded candidate saves **34 triangles (3.81%)** against the current prototype and **566 triangles (39.75%)** against the stated 1424-triangle native baseline. Raw accessor storage falls from **26,280 to 21,372 bytes**; raw GLB file size falls from **28,944 to 24,036 bytes**. These are unadapted geometry/file measurements, not runtime batching, frame-time, GPU, or native-finish acceptance results.

## Rounded construction and analytic normals

Three strict construction options were inspected in `/tmp/ci-home-models-fix-20261222`:

| Construction | Complete triangles | Outcome |
| --- | ---: | --- |
| Equal-corner closed loft, four horizontal annular outlines | 892 | Strict/exact, but retains a flat annular cap and offers no triangle saving. |
| Parallel-transport sweep of a closed rounded profile | 234 for wrap alone | Strict/exact, but its default frame reverses height and creates a 0.000690317 m width excess. Not selected. |
| Closed radial profile, 24-sided revolution, exact front-sector cut, exact union with drum | **858** | Selected for canonical render: same body bounds and angular resolution, a round crown, fewer triangles. |

The selected profile has inner/outer radii **0.310 / 0.390 m** below the crown. A **0.040 m radius semicircle** centered at `(radius=0.350, Y=0.720)` reaches `Y=0.760`. Four 45-degree profile panels meet at a shared crest. There is **no flat annular top cap**. The 24-segment full revolution supplies the same **16 panels over the retained 240-degree wrap** as the existing source. Removing a front-facing 120-degree sector puts its boundaries exactly on the angular vertices. The two end faces remain closed. `smooth(angle=50,weighted=false)` blends the crown's 45-degree panel joins while preserving the approximately 90-degree opening ends.

For a crown point `(x,y,z)`, let `r = sqrt(x*x + z*z)`. Its ideal semicircle normal is the unit vector proportional to

```text
((r - .350) * x/r, y - .720, (r - .350) * z/r).
```

Measured directly from the selected GLB after the export undo:

| Smooth crown row | Vertices measured | Ideal-normal error min / median / max | Exported normal Y range |
| --- | ---: | --- | --- |
| Y = 0.748284271 | 34 | 1.248460 / 1.333838 / 5.573604 degrees | 0.688426852 to 0.723375142 |
| Y = 0.760 crest | 17 | 1.825733 / 1.825757 / 1.841529 degrees | 0.999483526 to 0.999492347 |

The separate planar opening-end normals are excluded from this curved-surface comparison. All **128 crown panel triangles**, covering **85 shared geometric positions**, have **zero same-position normal-vector difference** across their smooth incident triangles. The curved shell's maximum face/corner deviation is **24.765633 degrees**, consistent with smoothing its 45-degree profile facets. It has **zero inverted corner normals** and a maximum unit-normal length error of **3.719e-8**. These are analytic and exported-normal checks, not a claim that the material render is already artifact-free. A `weighted=true` trial increased crest error to at most 2.798474 degrees; the unweighted policy was retained.

## Envelope, seating clearance, and finish contract

- Both complete models have source/body bounds **X [-.390,.390], Y [0,.760], Z [-.390,.370] m**, apart from rotation roundoff near zero. They open toward **+Z** with body **Y up**. GLB export maps body `(X,Y,Z)` to `(X,Z,-Y)`; undo Rx(+90 degrees) once in the existing adapter.
- The source drum is unchanged and the wrap still begins at **Y=.396**, overlapping the drum up to **Y=.400** for a closed strict union. The new crown begins at **Y=.720**, well above the cushion's **Y=.490** maximum; the seat/back opening is unchanged through the seated region.
- Cushion and wood **positions, normals, and triangle indices are array-identical** between baseline and rounded GLB. The new crown curves inward within the old outer envelope and opens outward above the old inner wall.
- `clearance(_wrap,fabric_cushion)` reports **CLEAR, min_dist=0.0074 m** for both recipes. The stated 10 mm vertex-radius gap is not the actual minimum polygon clearance: a conservative inner-panel bound is `.310*cos(pi/24) - .300 = .007347907 m`. Cushion-to-drum and shell-to-plinth contact are intentional; querying the entire shell against the cushion returns CONTACT because of the seat support.
- The existing `fabric_shell`, `fabric_cushion`, and `wood` role names are preserved. All actual native finish behavior remains the parent's adapter responsibility. No replacement material, normal-map suppression, flat-shading workaround, or new shader was introduced.

## Reproduction and handoff

The initial source SHA-256 is `322558c1cd254b191564ff3abaa475aabdb8dea9af05ab33ba5f44b3fd4f2e21`; its fresh baseline GLB SHA-256 is `6167bffad93364bd322773be5c00e7b6ac8edf73650940bfc73daedb36db3425`.

The saved rounded source SHA-256 is `7004821963bfd9a3818d5b5dad9f600c6261920df3a399a867ea3f285e730293`; its GLB SHA-256 is `5f63677ab88caf7e21e0deddb75b95171645f325b3922b0cc18f33399d3f6939`.

Artifacts in `/tmp/ci-home-models-fix-20261222`:

- `barrel-baseline.sculta`, `.glb`, `.json`, and `-mesh.json`: preserved source, strict observation, independent exported topology and normals.
- `barrel-candidate.sculta`, `.glb`, `.json`, `-mesh.json`, and `-normals.json`: final rounded recipe and evidence.
- `barrel-profile-b-wrap-clearance.json` and `barrel-baseline-wrap-clearance.json`: strict wrap/cushion clearance queries. The profile-b GLB is byte-identical to the final candidate GLB.
- `analyze_glb.py` and `crown_normals.py`: independent binary GLB parsing, welded topology, winding, finite/unit normals, and analytic crown-normal comparison. Geometry checks operate on exported positions after one Rx(+90 degrees) undo.

To repeat the selected strict export without a build or render:

```sh
node /home/liam/.npm/_npx/3f9c04760337c47f/node_modules/sculta-3d/bin/sculta.mjs eval \
  --strict --scene --json \
  --out /tmp/ci-home-models-fix-20261222/barrel-candidate.glb \
  /tmp/ci-home-models-fix-20261222/barrel-candidate.sculta
python3 /tmp/ci-home-models-fix-20261222/analyze_glb.py \
  /tmp/ci-home-models-fix-20261222/barrel-candidate.glb
python3 /tmp/ci-home-models-fix-20261222/crown_normals.py \
  /tmp/ci-home-models-fix-20261222/barrel-candidate.glb
```

The parent should compare the **unchanged 892-triangle source under its tangent patch first**, then the saved **858-triangle rounded candidate**, using canonical native material bindings and a reserved GPU slot. If the baseline already loses the wedges, record the tangent repair separately from the optional crown improvement. Keep the source unchanged until that comparison, as directed. This audit grants no rollout or production acceptance.

The complete saved candidate follows so the recipe survives `/tmp` cleanup:

```sculta
# REVIEW PROTOTYPE. Metres; body Y up, +Z front. Export undo: Rx(+90) once.
# Three semantic roles bind to the actual native shell/cushion/wood materials.
units("m")
R = 0.39
_q = sqrt(2)/2
# Closed radial profile: 80 mm wall, 40 mm round crown, highest point Y=.760.
# Four 45-degree crown panels meet at a shared crest; no broad annular top cap.
_profile = [(0.310,0.396),(R,0.396),(R,0.720),(0.350+0.040*_q,0.720+0.040*_q),(0.350,0.760),(0.350-0.040*_q,0.720+0.040*_q),(0.310,0.720),(0.310,0.396)]
# Remove the front 120 degrees; radial boundaries land on 24-segment vertices.
# This exact cut is made before height Z is rotated onto body Y.
_open = extrude2d([(0,0),(2,-2/sqrt(3)),(-2,-2/sqrt(3))],0.300,0.900)
_wrap = revolve(_profile,segs=24) | cut(_open) | rot(-90,0,0)
_drum = revolve([(0,0.080),(0.340,0.080),(0.370,0.120),(0.370,0.370),(0.340,0.400),(0,0.400)],segs=28) | rot(-90,0,0)
# Smooth across 45-degree crown panels, preserving the 90-degree opening ends.
fabric_shell = union([_wrap,_drum]) | smooth(angle=50,weighted=false)
# Cushion and plinth geometry/normal policy are identical to the prior prototype.
# The 10 mm radial vertex gap gives >=7.34 mm against the faceted inner wall.
fabric_cushion = revolve([(0,0.400),(0.280,0.400),(0.300,0.430),(0.250,0.475),(0.150,0.490),(0,0.485)],segs=28) | rot(-90,0,0) | smooth(angle=40)
wood = revolve([(0,0),(0.330,0),(0.350,0.078),(0.348,0.080),(0,0.080)],segs=28) | rot(-90,0,0) | smooth(angle=32)
```
