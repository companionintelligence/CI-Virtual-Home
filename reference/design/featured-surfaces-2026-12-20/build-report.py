"""Render the main measured results; historical runs are linked, never substituted."""

from pathlib import Path
import html
import gzip
import json
import math


ROOT = Path(__file__).resolve().parent
DESKTOP = str(Path.home() / 'Desktop/Featured home surfaces - 2026-12-20')
ORIGIN = 'http://127.0.0.1:8938'
# Match assets/home-names.ts; these are display labels, not house IDs.
NAMES = {'lakecabin': 'Lake Cabin', 'aurora': 'Aurora', 'seraphine': 'Winthrop',
         'studio-loft': 'Warehouse Loft', 'mesamariposa': 'Villa Mesa Mariposa'}
FAMILIES = {'lakecabin': 'chaudhry', 'aurora': 'halvorsen', 'seraphine': 'brennan',
            'studio-loft': 'valdivia', 'mesamariposa': 'iyer'}
SHOTS = {'core-orbit': 'Core and furniture', 'orbit': 'Whole-home overview',
         'walkthrough': 'Technical walkthrough capture'}


def esc(value):
    return html.escape(str(value), quote=True)


def number(value):
    return isinstance(value, (int, float)) and not isinstance(value, bool) and math.isfinite(value)


def fmt(value, digits=2):
    return f'{value:,.{digits}f}' if number(value) else '—'


def mib(value):
    return f'{value / 1048576:.2f} MiB' if number(value) else '—'


def difference(before, after):
    return after - before if number(before) and number(after) else None


def pair(before, after, formatter=fmt):
    return f'{formatter(before)} → {formatter(after)}'


def timing(variants, key, quantile='median'):
    return pair(*[((variants.get(v) or {}).get(key) or {}).get(quantile) for v in ('before', 'after')])


def surface_map_bytes(after):
    """Only fine-grain normals + coupled albedo/packed-normal maps, including mips."""
    memory = after.get('memory') or {}
    fine = memory.get('packedNormalRgbaMipBytes')
    coupled = memory.get('coupledPbrMapBytes')
    return fine + coupled if number(fine) and number(coupled) else None


def setup_cost(benchmark):
    # Repeated trials can reuse the same setup; do not sum these as page-load time.
    values = [((trial.get('metrics') or {}).get('surfaceReport') or {}).get('ms')
              for trial in benchmark.get('trials', []) if trial.get('version') == 'after']
    values = [value for value in values if number(value)]
    if not values:
        return '—'
    return (f'{fmt(values[0])} ms' if min(values) == max(values)
            else f'{fmt(min(values))}–{fmt(max(values))} ms')


def index_cases(document):
    cases = {}
    for case in document.get('cases', []):
        key = (case['house'], case['profile'])
        if key in cases:
            raise ValueError(f'Duplicate main case: {key}')
        cases[key] = case
    return cases


def primary(case):
    matches = [b for b in case.get('benchmarks', []) if b.get('primary')]
    return matches[0] if len(matches) == 1 else {}


def case_gates(case):
    """Include nested failures even if a stale flat gate list says everything passed."""
    gates = {}

    def add(items, prefix=''):
        for gate in items:
            name = prefix + gate['name']
            previous = gates.get(name)
            if previous is None or previous.get('pass') is True or gate.get('pass') is False:
                gates[name] = {**gate, 'name': name}

    add(case.get('gates', []))
    for benchmark in case.get('benchmarks', []):
        add(benchmark.get('gates', []), benchmark['shot'] + '/')
    for capture in case.get('captures', []):
        add(capture.get('gates', []), f'{capture["version"]}/{capture["shot"]}/')
    for comparison in case.get('comparisons', []):
        add(comparison.get('gates', []), comparison['shot'] + '/')
    return list(gates.values())


def case_status(case):
    gates = case_gates(case)
    if case.get('state') == 'failed' or any(g.get('pass') is False for g in gates):
        return 'Failed'
    if (case.get('state') != 'complete' or not gates or any(g.get('pass') is not True for g in gates)
            or ('benchmarks' in case and not primary(case))):
        return 'Incomplete'
    return 'Passed'


def document_status(document, cases, expected):
    if document.get('status') == 'failed' or document.get('failedGates'):
        return 'Failed'
    states = [case_status(case) for case in cases.values()]
    if 'Failed' in states:
        return 'Failed'
    if (document.get('status') != 'passed' or not expected or not expected.issubset(cases)
            or any(state != 'Passed' for state in states)):
        return 'Incomplete'
    return 'Passed'


def badge(status):
    return f'<strong class="status {status.lower()}">{esc(status)}</strong>'


def surface_report(case):
    captures = case.get('captures', [])
    ordered = sorted(captures, key=lambda c: c.get('shot') != 'core-orbit')
    for capture in ordered:
        if capture.get('version') == 'after':
            metrics = capture.get('metrics') or {}
            report = metrics.get('surfaceReport') or metrics.get('report')
            if report:
                return report
    return {}


def imagepair(case, shot, title):
    images = []
    for version in ('before', 'after'):
        capture = next((c for c in case.get('captures', [])
                        if c.get('version') == version and c.get('shot') == shot), None)
        if capture is None:
            images.append(f'<p>{version.title()} capture unavailable.</p>')
            continue
        dimensions = capture.get('dimensions') or {}
        width, height = dimensions.get('width', 1280), dimensions.get('height', 800)
        filename = esc(capture['filename'])
        alt = esc(f'{title}, {case["profile"]}, {shot}, {version}')
        images.append(f'<figure><figcaption>{version.title()}</figcaption><a href="{filename}">'
                      f'<img src="{filename}" width="{esc(width)}" height="{esc(height)}" '
                      f'loading="lazy" alt="{alt}"></a></figure>')
    mobile = ' mobile' if case.get('profile') == 'mobile' else ''
    return f'<div class="pair{mobile}">' + ''.join(images) + '</div>'


def table(headers, rows):
    return ('<div class="scroll"><table><thead><tr>'
            + ''.join(f'<th>{esc(header)}</th>' for header in headers)
            + '</tr></thead><tbody>' + ''.join(rows) + '</tbody></table></div>')


def row(cells):
    return '<tr>' + ''.join(f'<td>{cell}</td>' for cell in cells) + '</tr>'


def gate_detail(gate):
    detail = gate.get('detail')
    if isinstance(detail, dict) and ('delta' in detail or 'allowedIncrease' in detail):
        return f'Δ {fmt(detail.get("delta"), 6)}; allowed increase {fmt(detail.get("allowedIncrease"), 6)}'
    return ''


def geometry_coverage(report, category=None):
    coverage = report.get('geometryCoverage') or {}
    if category:
        coverage = coverage.get(category) or {}
    counts = coverage.get('counts', coverage)
    labels = {'added': 'new bevels', 'existing-rounded': 'authored curves',
              'existing-beveled': 'authored bevels', 'sharp': 'retained sharp',
              'unsupported': 'unsupported'}
    parts = [f'{fmt(counts[key], 0)} {label}' for key, label in labels.items()
             if number(counts.get(key)) and counts[key] > 0]
    return '; '.join(parts) or 'Not reported'


def bevel_radius(report):
    coverage = report.get('geometryCoverage') or {}
    low, high = coverage.get('radiusWorldMin'), coverage.get('radiusWorldMax')
    if not number(low) or not number(high):
        return '—'
    return f'{fmt(low * 1000)}–{fmt(high * 1000)} mm'


def build_report(bench, audit, swatches, history=(), review_audit_available=False, detail_renders=(), furniture_renders=()):
    """Pure rendering lets CPU checks validate failures/memory without writing reports."""
    benchmarks, renders = index_cases(bench), index_cases(audit)
    houses = list(dict.fromkeys(
        [*bench.get('configuration', {}).get('houses', []),
         *audit.get('configuration', {}).get('houses', []),
         *(house for house, _ in benchmarks), *(house for house, _ in renders)]))
    profiles = list(dict.fromkeys(
        [*(p['id'] for p in bench.get('configuration', {}).get('profiles', [])),
         *(p['id'] for p in audit.get('configuration', {}).get('profiles', [])),
         *(profile for _, profile in benchmarks), *(profile for _, profile in renders)]))
    expected = {(house, profile) for house in houses for profile in profiles}
    bench_status = document_status(bench, benchmarks, expected)
    audit_status = document_status(audit, renders, expected)
    profile_name = lambda value: 'Mobile emulation' if value == 'mobile' else value.title()
    metadata, md = [], ['# Featured-home surface impact', '']
    fence = chr(96) * 3
    for filename, document, status in [('benchmark.json', bench, bench_status),
                                       ('render-audit.json', audit, audit_status)]:
        provenance = (f'Run {document.get("runId", "unreported")}; '
                      f'finished {document.get("finishedAt", "not reported")}; '
                      f'recorded status {document.get("status", "unreported")}.')
        metadata.append(f'<p><a href="{filename}">{filename}</a>: {badge(status)}. {esc(provenance)}</p>')
        md.append(f'[{filename}]({filename}): **{status}**. {provenance}')
        failures = document.get('failedGates', [])
        if failures:
            detail = '; '.join(f'{g.get("house", "")}/{g.get("profile", "")}/{g["name"]}' for g in failures)
            metadata.append(f'<p class="failed">Recorded failed gates: {esc(detail)}</p>')
            md.append(f'Recorded failed gates: {detail}')
        validation = document.get('validationHistory')
        if validation:
            text = json.dumps(validation, indent=2, ensure_ascii=False)
            metadata.append(f'<details><summary>{filename}: retained-run history</summary><pre>{esc(text)}</pre></details>')
            md.extend(['', f'{filename} validation history:', '', fence + 'json', text, fence])
    if bench.get('runId') != audit.get('runId'):
        metadata.append('<p class="failed">Source run IDs differ. Timing and captures do not describe one matched main run.</p>')
        md.extend(['', '**Source run IDs differ; timing and captures are not one matched main run.**'])

    gpu_renderers = sorted({str(c['gpu']['renderer']) for case in renders.values()
                            for c in case.get('captures', []) if (c.get('gpu') or {}).get('renderer')})
    renderer_note = 'Recorded host renderer: ' + ('; '.join(gpu_renderers) or 'unreported') + '.'
    limits = ('Mobile is 390 × 844, DPR 2, touch emulation and 4× CPU throttling on the host GPU; '
              'no physical-phone result is implied. GPU median/p95 are timer-query milliseconds, '
              'separate from CPU command submission. Wall-proxy timing is labelled separately. No FPS inference.')
    memory_note = ('Added live texture-format bytes = after.memory.packedNormalRgbaMipBytes + '
                   'after.memory.coupledPbrMapBytes: fine-grain RGBA8 normals plus coupled albedo and '
                   'packed normals, including mip levels. Separate roughness maps are export/preview data '
                   'and unused shader samplers. These are format estimates, not measured driver memory. '
                   'UV bytes are included in geometry bytes and are not added again. Unreported values stay unavailable.')
    setup_note = ('One-time surface setup is read from after-trial metrics.surfaceReport.ms; repeated '
                  'trials can reuse that setup. This is not full page-load time or time to interactive. '
                  'Libraries are cached; there is no per-frame generation. Actual-phone testing is needed before wider rollout.')
    md.extend(['', limits, renderer_note, '', memory_note, '', setup_note, ''])

    summary_rows, geometry_rows, coverage_rows, coverage_md, finish_rows, finish_md, sections, sections_md = [], [], [], [], [], [], [], []
    md.extend(['| Home / profile | GPU median ms, before → after | GPU p95 ms, before → after | One-time surface setup | Benchmark gates | Render gates |',
               '|---|---:|---:|---:|---|---|'])
    for house in houses:
        title = NAMES.get(house, house)
        details, timing_rows, resource_rows, gate_rows, diagnostics, home_md = [], [], [], [], [], []
        for profile in profiles:
            key, label = (house, profile), profile_name(profile)
            case, render = benchmarks.get(key, {}), renders.get(key, {})
            selected = primary(case)
            variants = selected.get('variants') or {}
            bstatus, rstatus = case_status(case), case_status(render)
            summary_rows.append(row([f'<a href="#{esc(house)}">{esc(title)}</a> · {esc(label)}',
                                     timing(variants, 'gpuMs'), timing(variants, 'gpuMs', 'p95'),
                                     setup_cost(selected), badge(bstatus), badge(rstatus)]))
            md.append(f'| {title} / {label} | {timing(variants, "gpuMs")} | {timing(variants, "gpuMs", "p95")} | {setup_cost(selected)} | {bstatus} | {rstatus} |')
            report = surface_report(render)
            finish = report.get('furnitureFinish') or {}
            proofs = report.get('bevelSafety') or []
            max_inward = max((p.get('inwardShrinkWorld', 0) for p in proofs), default=0)
            max_outward = max((p.get('outwardExpansionWorld', 0) for p in proofs), default=0)
            finish_values = [title + ' · ' + label, fmt(finish.get('eligibleMeshes'), 0),
                             fmt(finish.get('beveledMeshes'), 0), fmt(finish.get('authoredRoundedMeshes'), 0),
                             fmt(finish.get('remainingParts'), 0), fmt(finish.get('intentionalExclusions'), 0),
                             fmt(max_inward * 1000, 3), fmt(max_outward * 1000, 6)]
            finish_rows.append(row([esc(c) for c in finish_values]))
            finish_md.append('| ' + ' | '.join(finish_values) + ' |')
            applied_meshes = f'{fmt(report.get("normalMappedMeshes"), 0)} / {fmt(report.get("meshes"), 0)}'
            coverage_rows.append(row([esc(title + ' · ' + label), esc(applied_meshes),
                                      esc(geometry_coverage(report, 'furniture')), esc(bevel_radius(report))]))
            coverage_md.append(f'| {title} / {label} | {applied_meshes} | {geometry_coverage(report, "furniture")} | {bevel_radius(report)} |')
            before, after = [variants.get(v) or {} for v in ('before', 'after')]
            bc, ac = [v.get('counts') or {} for v in (before, after)]
            geometry_rows.append(row([esc(title + ' · ' + label), fmt(report.get('normalMappedMeshes'), 0),
                                      fmt(report.get('beveledMeshes'), 0),
                                      fmt(difference(bc.get('triangles'), ac.get('triangles')), 0),
                                      fmt(report.get('maxBevelBoundsDelta'), 9),
                                      mib(difference(bc.get('geometryBytes'), ac.get('geometryBytes'))),
                                      mib(surface_map_bytes(after))]))
            diagnostics.append(f'<p>{esc(label)}: {fmt(report.get("normalMappedMeshes"), 0)} surface meshes; '
                               f'{fmt(report.get("beveledMeshes"), 0)} beveled parts; '
                               f'maximum bevel bounds delta {fmt(report.get("maxBevelBoundsDelta"), 9)} m; '
                               f'{fmt(report.get("authoredNormalMapsPreserved"), 0)} authored normal-map materials preserved; '
                               f'{fmt(report.get("coupledMaterials"), 0)} coupled patterned materials.</p>')
            diagnostics.append(f'<p>{esc(geometry_coverage(report))}. World bevel radius: {esc(bevel_radius(report))}. '
                               f'Allocated surface frames before batching: {mib(report.get("tangentBytes"))}. '
                               'Visible frame attributes are already included in measured geometry bytes.</p>')
            home_md.append(f'{label}: {fmt(report.get("normalMappedMeshes"), 0)} surface meshes; '
                           f'{fmt(report.get("beveledMeshes"), 0)} beveled parts; '
                           f'maximum bevel bounds delta {fmt(report.get("maxBevelBoundsDelta"), 9)} m.')
            override = case.get('configurationOverride')
            if override:
                text = json.dumps(override, ensure_ascii=False)
                diagnostics.append(f'<p>{esc(label)} confirmation/override: <code>{esc(text)}</code></p>')
                home_md.append(f'{label} confirmation/override: {text}')
            failed_render = [g['name'] for g in case_gates(render) if g.get('pass') is not True]
            if failed_render:
                diagnostics.append(f'<p class="failed">{esc(label)} render gates: {esc(", ".join(failed_render))}</p>')
                home_md.append(f'{label} render gates failed/unresolved: {", ".join(failed_render)}')
            for gate in case_gates(case):
                status = 'Passed' if gate.get('pass') is True else 'Failed' if gate.get('pass') is False else 'Incomplete'
                gate_rows.append(row([esc(label), esc(gate['name']), badge(status), esc(gate_detail(gate))]))
                if status != 'Passed':
                    home_md.append(f'{label} benchmark gate **{status}**: {gate["name"]}; {gate_detail(gate)}')

            # Every current benchmark, including optional non-primary shots, is shown.
            for benchmark in case.get('benchmarks', []):
                variants = benchmark.get('variants') or {}
                before, after = [variants.get(v) or {} for v in ('before', 'after')]
                bc, ac = [v.get('counts') or {} for v in (before, after)]
                memory = after.get('memory') or {}
                description = f'{label} · {benchmark["shot"]}' + (' (primary)' if benchmark.get('primary') else '')
                sources = pair(before.get('timingSource', 'unreported'), after.get('timingSource', 'unreported'), str)
                samples = pair(*[(v.get('gpuMs') or {}).get('samples') for v in (before, after)], lambda n: fmt(n, 0))
                setup = setup_cost(benchmark)
                timing_cells = [description, timing(variants, 'gpuMs'), timing(variants, 'gpuMs', 'p95'),
                                timing(variants, 'cpuSubmitMs'), timing(variants, 'cpuSubmitMs', 'p95'),
                                samples, sources, setup]
                timing_rows.append(row([esc(c) for c in timing_cells]))
                if any(v.get('gpuWallproxyMs') for v in (before, after)):
                    diagnostics.append(f'<p>{esc(description)} wall-proxy median / p95 ms (not GPU timer data): '
                                       f'{timing(variants, "gpuWallproxyMs")} / {timing(variants, "gpuWallproxyMs", "p95")}.</p>')
                    home_md.append(f'{description} wall-proxy median / p95 ms (not GPU timer data): '
                                   f'{timing(variants, "gpuWallproxyMs")} / {timing(variants, "gpuWallproxyMs", "p95")}.')
                int_pair = lambda key: pair(bc.get(key), ac.get(key), lambda n: fmt(n, 0))
                geometry = pair(bc.get('geometryBytes'), ac.get('geometryBytes'), mib)
                delta = difference(bc.get('geometryBytes'), ac.get('geometryBytes'))
                resource_cells = [description, int_pair('drawCalls'), int_pair('triangles'), int_pair('renderTriangles'),
                                  geometry, mib(delta), mib(memory.get('uvBytesIncludedInGeometryBytes')),
                                  mib(memory.get('tangentBytesIncludedInGeometryBytes')),
                                  mib(memory.get('packedNormalRgbaMipBytes')), mib(memory.get('coupledPbrMapBytes')),
                                  mib(surface_map_bytes(after))]
                resource_rows.append(row([esc(c) for c in resource_cells]))
                home_md.extend(['', f'**{description}**', '',
                                f'GPU median / p95 ms: {timing(variants, "gpuMs")} / {timing(variants, "gpuMs", "p95")}. '
                                f'CPU submission median / p95 ms: {timing(variants, "cpuSubmitMs")} / {timing(variants, "cpuSubmitMs", "p95")}. '
                                f'GPU timer samples, before → after: {samples}; source: {sources}. One-time surface setup: {setup}.',
                                f'Full-frame draws: {int_pair("drawCalls")}; scene triangles: {int_pair("triangles")}; '
                                f'full-frame rendered triangles: {int_pair("renderTriangles")}. '
                                f'Geometry: {geometry} (added {mib(delta)}); UVs already included: {mib(memory.get("uvBytesIncludedInGeometryBytes"))}. '
                                f'Surface frames already included: {mib(memory.get("tangentBytesIncludedInGeometryBytes"))}. '
                                f'Fine-grain packed maps: {mib(memory.get("packedNormalRgbaMipBytes"))}; '
                                f'coupled albedo + packed normal: {mib(memory.get("coupledPbrMapBytes"))}; '
                                f'added live texture-format total: {mib(surface_map_bytes(after))}.'])

        # Core views lead, exterior overviews follow, and all walkthrough pairs remain accessible.
        shots = list(dict.fromkeys([*SHOTS, *(c['shot'] for profile in profiles
                                            for c in renders.get((house, profile), {}).get('captures', []))]))
        for shot in shots:
            for profile in profiles:
                render = renders.get((house, profile), {})
                if not any(c.get('shot') == shot for c in render.get('captures', [])):
                    continue
                opened = ' open' if shot == 'core-orbit' and profile == 'desktop' else ''
                note = ('<p>Lake Cabin at t=.45 is a blank wall in both versions. This unchanged frame is a '
                        'stable benchmark, not a material preview.</p>' if house == 'lakecabin' and shot == 'walkthrough' else '')
                details.append(f'<details{opened}><summary>{esc(profile_name(profile))} · '
                               f'{esc(SHOTS.get(shot, shot))}</summary>{note}{imagepair(render, shot, title)}</details>')
        for profile in profiles:
            for subject in ('rims', 'compound'):
                paired = [c for c in furniture_renders if c.get('home') == house
                          and c.get('profile') == profile and c.get('subject') == subject]
                if not paired:
                    continue
                images = []
                for capture in sorted(paired, key=lambda c: c['version'] != 'before'):
                    filename, dimensions = capture['file'], capture['dimensions']
                    caption = capture['version'].title() + ' · ' + capture['asset']
                    images.append(f'<figure><figcaption>{esc(caption)}</figcaption><a href="{esc(filename)}">'
                                  f'<img src="{esc(filename)}" width="{dimensions["width"]}" height="{dimensions["height"]}" '
                                  f'loading="lazy" alt="{esc(title + ": " + caption)}"></a></figure>')
                    home_md.append(f'[{profile_name(profile)}: {caption}]({filename})')
                mobile = ' mobile' if profile == 'mobile' else ''
                details.append(f'<details open><summary>{esc(profile_name(profile))} · {esc(subject.title())} furniture finish</summary>'
                               '<p>Previous surface upgrade → completed furniture bevels. Actual home assets and aligned materials, '
                               'isolated under matched studio lighting to expose edges. Full-home performance uses ordinary tour lighting.</p>'
                               f'<div class="pair{mobile}">' + ''.join(images) + '</div></details>')
            macros = [capture for capture in detail_renders
                      if capture.get('home') == house and capture.get('profile') == profile]
            if not macros:
                continue
            images = []
            for capture in macros:
                filename, dimensions = capture['file'], capture['dimensions']
                label = ('Wood and furniture edge' if capture['subject'] == 'wood' else 'Core powder coat')
                caption = f'{label} · {fmt(capture["standoffMetres"] * 1000, 0)} mm macro · inspection light'
                images.append(f'<figure><figcaption>{esc(caption)}</figcaption><a href="{esc(filename)}">'
                              f'<img src="{esc(filename)}" width="{dimensions["width"]}" height="{dimensions["height"]}" '
                              f'loading="lazy" alt="{esc(title + ": " + caption)}"></a></figure>')
                home_md.append(f'[{profile_name(profile)}: {caption}]({filename})')
            mobile = ' mobile' if profile == 'mobile' else ''
            details.append(f'<details><summary>{esc(profile_name(profile))} · Material close-ups</summary>'
                           '<p>Actual scene materials at their restored settings, with optional unshadowed raking light. '
                           'These are diagnostic macro views; ordinary tour lighting and cameras are unchanged.</p>'
                           f'<div class="pair{mobile}">' + ''.join(images) + '</div></details>')
        query = f'mode=view&amp;house={esc(house)}&amp;family={esc(FAMILIES.get(house, ""))}&amp;entry=gallery&amp;play=0'
        actions = (f'<p class="actions"><a class="ci-btn ci-btn--primary" href="{ORIGIN}/room-creator.html?{query}&amp;surfaces=1">Open updated home</a>'
                   f'<a href="{ORIGIN}/room-creator.html?{query}&amp;surfaces=0">Open baseline</a></p>')
        performance = table(['Profile / shot', 'GPU median ms, before → after', 'GPU p95 ms',
                             'CPU submit median ms', 'CPU submit p95 ms', 'GPU timer samples, before → after',
                             'Timing source, before → after', 'One-time surface setup'], timing_rows)
        resources = table(['Profile / shot', 'Full-frame draws, before → after', 'Scene triangles, before → after',
                           'Rendered triangles, all passes', 'Geometry, before → after', 'Added geometry',
                           'UVs included in geometry', 'Surface frames included in geometry', 'Fine-grain packed maps', 'Coupled albedo + packed normal',
                           'Added live texture-format total'], resource_rows)
        gates = table(['Profile', 'Recorded benchmark gate', 'Result', 'Recorded delta / allowance'], gate_rows)
        sections.append(f'<section id="{esc(house)}"><h2>{esc(title)}</h2>{actions}'
                        + ''.join(details) + '<details><summary>Geometry, timing, memory and actual gates</summary>'
                        + ''.join(diagnostics) + performance + resources + gates + '</details></section>')
        sections_md.extend(['', f'## {title}', '', *home_md])

    md.extend(sections_md)
    texturecards = []
    for preset in swatches.get('presets', []):
        parameters = preset['parameters']
        size = ' × '.join(f'{v * 1000:g}' for v in parameters['period'])
        tiles = ''.join(f'<figure><figcaption>{key.title()}</figcaption><div class="tile" role="img" '
                        f'aria-label="{esc(preset["kind"])} {key}, repeating two by two" '
                        f'style="background-image:url({esc(preset[key])})"></div></figure>'
                        for key in ('color', 'normal', 'height', 'mask', 'roughness') if key in preset)
        texturecards.append(f'<article><h3>{esc(preset["kind"])}</h3><p>{size} mm physical tile · '
                            f'{parameters["heightScale"] * 1e6:g} μm height · {parameters["normalStrength"]:g} strength</p>'
                            f'<div class="tiles">{tiles}</div></article>')

    review_label = 'Material-review audit' + ('' if review_audit_available else ' (pending generation)')
    links = ('<a href="benchmark.json">Benchmark and raw trials</a> · <a href="render-audit.json">Render audit</a> · '
             f'<a href="material-review-audit.json">{review_label}</a> · <a href="README.md">Technical notes and reproduction</a>')
    history_links = ' · '.join(f'<a href="{esc(name)}">{esc(name)}</a>' for name in history)
    md.extend(['', '[Material review](materials.html) · [Render audit](render-audit.json) · '
               f'[{review_label}](material-review-audit.json) · [Technical notes](README.md)', '',
               f'Desktop review folder: {DESKTOP}', '', 'Historical runs (not substituted into current tables):', '',
               ' · '.join(f'[{name}]({name})' for name in history)])
    intro = ('<header><h1>Five homes. A finer finish.</h1><p>Aligned surface maps, softer eligible furniture edges '
             'and the refined Core enclosure. Start with the Core comparisons, then inspect materials in place.</p>'
             '<p class="actions"><a class="ci-btn ci-btn--primary" href="materials.html">Review materials, sliders and comments</a></p>'
             '<nav aria-label="Review"><a href="#impact">Impact and gates</a>'
             + ''.join(f'<a href="#{esc(h)}">{esc(NAMES.get(h, h))}</a>' for h in houses)
             + f'<a href="#materials">{len(texturecards)} material presets</a><a href="README.md">Technical notes</a></nav></header>')
    capture_count = sum(len(case.get('captures', [])) for case in renders.values())
    impact = ('<section id="impact"><h2>Measured impact</h2>' + ''.join(metadata)
              + f'<p>{esc(limits)}</p><p>{esc(renderer_note)}</p>'
              + table(['Home / profile', 'GPU median ms, before → after', 'GPU p95 ms, before → after',
                       'One-time surface setup', 'Benchmark gates', 'Render gates'], summary_rows)
              + table(['Home / profile', 'Surface meshes', 'Beveled parts', 'Added scene triangles',
                       'Maximum bevel bounds delta, m', 'Added geometry, UVs included',
                       'Added live texture-format total'], geometry_rows)
              + table(['Home / profile', 'Meshes with relief / total', 'Furniture geometry coverage', 'World bevel radius'], coverage_rows)
              + table(['Home / profile', 'Eligible furniture meshes', 'Bevel present', 'Authored curved finish',
                       'Unfinished hard parts', 'Intentional exclusions', 'Max inward trim, mm', 'Max outward change, mm'], finish_rows)
              + '<p>Relief includes authored normal maps, aligned generated PBR and the fine-grain shader layer. '
                'Screens, light lenses, artwork and zero-thickness sheets are intentional bevel exclusions. Glass furniture gets geometric bevels while retaining its optical material. '
                'Authored cushions and cloth retain their sampled soft geometry. Compound coverage counts unfinished components, not just changed meshes. '
                'All bevels stay inside verified source or open-shell envelopes. Acute joins can trim more than one fillet radius: measured inward loss must fit the derived corner-cut limit, capped at two radii. Raw local bounds deltas remain in the JSON. '
                'Use Macro close-up and Surface light in the material review to inspect the actual edge and grain.</p>'
              + '<p>Recorded gates determine pass/fail; a marginal failure is still a failure. Fixed drawing buffers, '
                'matching cameras and the full viewer pipeline include shadows and postprocessing. Lower timings in '
                'one trial do not establish that added materials make rendering faster.</p>'
              + f'<p>{capture_count} main captures retained: Core comparisons, whole-home overviews and technical walkthroughs.</p>'
              + f'<p>{esc(setup_note)}</p><p>{esc(memory_note)}</p><p>{links}</p>'
              + f'<p>Desktop review folder: <code>{esc(DESKTOP)}</code>; viewer assets: <code>site/</code>.</p>'
              + f'<details><summary>Preserved historical full runs and rechecks</summary><p>{history_links}</p></details></section>')
    material = (f'<section id="materials"><h2>{len(texturecards)} periodic material fields</h2>'
                '<p>Authored colour/normal PBR pairs remain untouched. Flat patterned wood grain, planks, brick, siding '
                'and stone use synchronized colour, normal and roughness from one height/mask, with two live samples '
                '(colour + normal/roughness alpha). Flat unpatterned finishes use one packed fine-grain sample, '
                'filtered by projected pixel footprint while retaining resolved close-up detail. '
                'Live generation is 128² on desktop/mobile, except Core powder coat at 256² desktop / 128² mobile.</p>'
                '<p>Paint/plaster, ceramic and leather are included. Explicitly tagged leather/hide uses fine irregular '
                'pores, preserving the upholstery finish. Future additions to consider: rubber, clearcoat and cork.</p>'
                '<p>These generator inspection previews repeat 2 × 2. Height is contrast-scaled; preview image resolution '
                'does not set the live map budget. For actual home colour/normal/roughness previews and aligned size/rotation '
                'controls, <a href="materials.html">open the material review</a>. Comments, settings and Draft / Needs changes / '
                'Approved statuses save in the browser and through the local review server, with JSON import/export. '
                'These are local review settings; saving does not publish production changes.</p>'
                + ''.join(texturecards) + '</section>')
    page = ('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" '
            'content="width=device-width,initial-scale=1"><title>Featured homes · Surface upgrade</title>'
            '<link rel="stylesheet" href="canon/tokens.css"><link rel="stylesheet" href="canon/site-system.css">'
            f'<style>{STYLE}</style></head><body><main>{intro}{impact}' + ''.join(sections) + material
            + '<footer><p>Limited to the five featured homes. Transparent surfaces, water, foliage, screens and '
              'the neighbourhood retain their purpose-built rendering. Physical-phone validation remains outstanding.</p></footer>'
              '</main></body></html>')
    # Put the decision and comparison table first in the portable Markdown.
    # Raw provenance stays available immediately below it and in the JSON.
    table_start = next(i for i, line in enumerate(md) if line.startswith('| Home / profile |'))
    table_end = table_start
    while table_end < len(md) and md[table_end].startswith('|'):
        table_end += 1
    passed_cases = sum(case_status(case) == 'Passed' for case in benchmarks.values())
    gpu_gates = [gate for case in benchmarks.values() for benchmark in case.get('benchmarks', [])
                 for gate in benchmark.get('gates', []) if gate['name'] == 'gpuRegression']
    view_checks = f'{sum(gate.get("pass") is True for gate in gpu_gates)}/{len(gpu_gates)}'
    overview = [md[0], '', '[Open the material review](http://127.0.0.1:8938/reference/design/featured-surfaces-2026-12-20/materials.html) · [Before/after gallery](index.html)', '',
                f'Home/profile GPU budget checks: **{passed_cases}/{len(expected)} passed**. '
                f'Individual measured view checks: **{view_checks} passed**. Render audit: **{audit_status}**.', '',
                'The summary uses the unchanged primary walkthrough frame. Core/furniture view timings are included below for every home and profile.', '',
                *md[table_start:table_end], '',
                '## Actual surface and geometry coverage', '',
                '| Home / profile | Meshes with relief / total | Furniture geometry coverage | World bevel radius |',
                '|---|---:|---|---:|', *coverage_md, '',
                '| Home / profile | Eligible furniture meshes | Bevel present | Authored curved finish | Unfinished hard parts | Intentional exclusions | Max inward trim, mm | Max outward change, mm |',
                '|---|---:|---:|---:|---:|---:|---:|---:|', *finish_md, '',
                'Relief includes authored normals, aligned generated PBR and fine-grain shader normals. '
                'Solid glass furniture gets geometric bevels while retaining its optical material. Screens, light lenses, artwork and zero-thickness sheets are intentional exclusions. '
                'Authored cushions and cloth keep their soft geometry; partial compound changes report every unfinished component. '
                'Fillets stay inside verified source/open-shell envelopes. At acute joins, inward trim is bounded by the derived corner cut, capped at two physical radii. '
                'Macro close-up and Surface light expose actual edges and grain in the material review.', '',
                '## Measurement details', '',
                *md[1:table_start], *md[table_end:]]
    return page, '\n'.join(overview) + '\n'


STYLE = '''@font-face{font-family:Manrope;src:url(assets/manrope.woff2);font-weight:200 800}*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:var(--background);color:var(--foreground);font:var(--type-body)/1.5 var(--font-sans)}main{max-width:1440px;padding:24px 16px 64px;margin:auto}h1,h2{font-size:var(--type-title);line-height:1.2;font-weight:650;margin:0 0 12px}h3,summary{font-size:var(--type-body);font-weight:600}p{margin:8px 0 16px}a{color:var(--link);text-underline-offset:3px}nav,.actions{display:flex;flex-wrap:wrap;gap:12px 24px;align-items:start}nav a,.actions a{min-height:44px;display:inline-flex;align-items:center}section{padding-top:24px;margin-top:28px;border-top:1px solid var(--hairline)}summary{cursor:pointer;color:var(--link);min-height:44px;align-content:center;margin:12px 0}.scroll{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:var(--type-label)}th,td{border-bottom:1px solid var(--hairline);text-align:left;padding:12px 8px;vertical-align:top}.pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:8px 0 24px}.pair.mobile{max-width:800px}figure{margin:0;min-width:0}figcaption{font-size:var(--type-label);margin-bottom:6px}img{display:block;width:100%;height:auto;border:1px solid var(--hairline)}article{padding:16px 0;border-top:1px solid var(--hairline)}article p,footer{font-size:var(--type-label)}.tiles{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}.tile{aspect-ratio:1;max-width:256px;background-size:50% 50%;background-repeat:repeat;border:1px solid var(--hairline)}pre{overflow-x:auto;white-space:pre-wrap;overflow-wrap:anywhere}code{overflow-wrap:anywhere}.status{white-space:nowrap}.failed{color:var(--foreground);font-weight:700}.failed:before{content:'⚠ '}.incomplete{font-style:italic}@media(max-width:650px){main{padding:20px 8px 40px}.pair{grid-template-columns:1fr}.pair.mobile{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.tiles{grid-template-columns:repeat(2,minmax(0,1fr))}th,td{min-width:90px;padding:10px 8px}}'''


def report_path(name):
    """Raw local reports take precedence over their losslessly compressed PR copies."""
    raw = ROOT / name
    return raw if raw.exists() else ROOT / (name + '.gz')


def load_document(name):
    path = report_path(name)
    if path.suffix == '.gz':
        with gzip.open(path, 'rt', encoding='utf-8') as stream:
            return json.load(stream)
    return json.loads(path.read_text(encoding='utf-8'))


def main():
    # Always read the canonical files at execution time; never merge a historical recheck here.
    bench, audit, swatches = [load_document(name)
                              for name in ('benchmark.json', 'render-audit.json', 'swatches/manifest.json')]
    history = sorted({p.name for pattern in ('benchmark-*.json', 'render-audit-*.json', 'benchmark-*.json.gz', 'render-audit-*.json.gz') for p in ROOT.glob(pattern)})
    detail_file = ROOT / 'material-detail-renders.json'
    detail_renders = json.loads(detail_file.read_text()) if detail_file.exists() else []
    furniture_file = ROOT / 'renders/furniture-details/manifest.json'
    furniture_renders = json.loads(furniture_file.read_text()).get('captures', []) if furniture_file.exists() else []
    page, impact = build_report(bench, audit, swatches, history, report_path('material-review-audit.json').exists(), detail_renders, furniture_renders)
    # Preserve every measurement while linking the compressed evidence shipped in git.
    for name in ('benchmark.json', 'render-audit.json', 'material-review-audit.json'):
        if report_path(name).suffix == '.gz':
            page = page.replace(f'href="{name}"', f'href="{name}.gz"')
            impact = impact.replace(f']({name})', f']({name}.gz)')
    (ROOT / 'index.html').write_text(page, encoding='utf-8')
    (ROOT / 'impact.md').write_text(impact, encoding='utf-8')
    print('Built review and impact from main benchmark.json / render-audit.json; historical runs preserved.')


if __name__ == '__main__':
    main()
