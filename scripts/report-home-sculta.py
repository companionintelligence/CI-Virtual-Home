#!/usr/bin/env python3
"""Generate evidence only: no builds, renders, GPU work or acceptance edits.

--additional-audit/--additional-instances merge disjoint cases.
--repeat-audit/--repeat-instances are repeatable ordered overrides: the last
explicit input wins for ALL supplied cases, regardless of whether it is faster.
Repeat audits cover every base profile case of their selected types within
their declared homes; unrelated homes from additional audits are not replaced.
New captures replace matching images; a timing-only repeat keeps existing images.
Raw inputs, including superseded repeats, are copied into input-audits/.

--scenes accepts the actual full-home audit format:
  {status, failures:[], diagnostics:[], homes:[{
    home, profile, profiles:{width,height,dpr,cpu}, pass,
    snapshots:{core:{native:{metrics,story,core},sculta:{metrics,story,core}},
               story:{native:{metrics,story,core},sculta:{metrics,story,core}}},
    performance:[{view, variants:{native/sculta:{
      metrics, cpuMs:{median,p95,samples}, gpuMs:{median,p95,samples},
      wallMs:{median,p95,samples}}}, trials:[]}],
    interactions:{beats,coreWake,lid,pass}, gates:[{name,pass}]
  }], captures:[{home,profile,version,file,...}]}

Optional layoutReports/floorplanReports at the top level or per home are local
paths or {file,label}; --layout-report FILE can also attach a separate floorplan
or layout report. References alone do not certify a layout check. Missing scene,
timing, layout or interaction checks remain unverified. Actual source placement
counts additionally require matching current HouseSpec hashes, source hashes and
per-type replacement counts. sourceEnabled is read, never promoted.

Only known generated output files/folders are archived on an explicit report
run. Desktop ui/, feedback, notes and unrelated files remain in place.
"""
import argparse
import gzip
from collections import Counter
from datetime import datetime, timezone
import hashlib
import html
import json
import math
from pathlib import Path
import shutil


ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / 'reference/design/home-sculta-pilot-2026-12-21'
FEATURED_HOMES = ('lakecabin', 'mesamariposa', 'aurora', 'seraphine', 'studio-loft')
GENERATED_OUTPUTS = ('Review.md', 'review.html', 'performance.json', 'summary.json',
                     'audit.json', 'instance-audit.json', 'evidence-inputs.json',
                     'renders', 'scenes', 'input-audits', 'cactus')
PAIR_CHECKS = ('canonicalMaterials', 'textureIdentity', 'matchedCameras',
               'finiteAttributes', 'exactSize', 'retainedNative')


def require(condition, message):
    if not condition:
        raise ValueError(message)


def digest(file):
    return hashlib.sha256(file.read_bytes()).hexdigest()


def read_json(file):
    return json.loads(file.read_text())


def audit_file(value):
    file = Path(value).expanduser().resolve()
    return file / 'audit.json' if file.is_dir() else file


def case_key(row):
    return row['home'], row['type'], row.get('instance', 0), row['profile']


def canonical(rows):
    return sorted(json.dumps(r, sort_keys=True) for r in rows)


def load_audit(value):
    file = audit_file(value)
    data = read_json(file)
    require(data.get('status') == 'passed' and data.get('smoke') is False
            and not data.get('failures') and not data.get('consoleErrors'),
            f'{file}: completed non-smoke passing audit required')
    require(data.get('comparisons'), f'{file}: no comparisons')
    if data.get('cases') and data.get('profiles'):
        expected = {case_key({**case, 'profile': profile['id']})
                    for case in data['cases'] for profile in data['profiles']}
        actual = {case_key(row) for row in data['comparisons']}
        require(expected == actual and len(actual) == len(data['comparisons']),
                f'{file}: comparison coverage differs from its declared cases/profiles')
    for row in data['comparisons']:
        verify_pair(row)
    return file, data


def verify_pair(row):
    require(row['home'] in FEATURED_HOMES, f'Unsupported home: {row["home"]}')
    require(all(row.get('checks', {}).get(k) is True for k in PAIR_CHECKS),
            f'{case_key(row)}: missing isolated checks')
    a, b = row['before'], row['after']
    for metrics in (a, b):
        require(metrics.get('nonfinite') == 0, 'Nonfinite geometry')
        require(all(metrics.get('contracts', {}).get(k) is True for k in
                    ('nativeMaterialIdentities', 'shaderIdentity', 'textureIdentity', 'noGlbStretch')),
                f'{case_key(row)}: native material/shader/texture contract missing')
        policy = metrics.get('batchPolicy', {})
        active = policy.get('generatedScopeActive') is True or 'generated scope active' in policy.get('scope', '')
        require(active and policy.get('identicalForBothVersions') is True
                and metrics.get('batch', {}).get('after') == metrics.get('drawCalls'),
                f'{case_key(row)}: active generated-unit batching is not evidenced')
        require(metrics.get('bufferWidth', 0) > 0 and metrics.get('bufferHeight', 0) > 0,
                'Actual drawing buffer dimensions missing')
    require(canonical(a.get('materialContracts', [])) == canonical(b.get('materialContracts', [])),
            f'{case_key(row)}: material/uniform contracts differ')
    require(canonical(a.get('textures', [])) == canonical(b.get('textures', [])),
            f'{case_key(row)}: texture resources differ')
    require(b.get('contracts', {}).get('sourceHashMatches') is True
            and b.get('retention', {}).get('unchanged') is True,
            f'{case_key(row)}: current source or retained-native check missing')


def finite(value):
    return isinstance(value, (int, float)) and not isinstance(value, bool) and math.isfinite(value)


def timing(variant):
    result = {}
    aliases = {'cpuSubmissionMs': 'cpuMs', 'gpuElapsedMs': 'gpuMs',
               'fencedWallProxyMs': 'wallMs'}
    for field, alias in aliases.items():
        sample = variant.get(field, variant.get(alias))
        result[field] = sample if isinstance(sample, dict) and sample.get('samples', 0) > 0 and all(finite(sample.get(k)) for k in ('median', 'p95')) else None
    result.update({k: variant.get(k) for k in ('disjointTrials', 'missingGpuSamples')})
    return result


def measured(variants):
    return all(timing(variants.get(v, {}))['cpuSubmissionMs'] is not None
               for v in ('native', 'sculta'))


def geometry(metrics):
    result = {k: metrics.get(k) for k in
              ('triangles', 'drawCalls', 'geometryBytes', 'bufferWidth',
               'bufferHeight', 'pixelRatio', 'batch', 'batchPolicy', 'storage')}
    result['uniqueMaterials'] = metrics.get('uniqueMaterials', metrics.get('materialCount'))
    result['uniqueTextures'] = metrics.get('uniqueTextures', metrics.get('textureCount'))
    result['rendererCalls'] = metrics.get('render', {}).get('calls', metrics.get('drawCalls'))
    report = metrics.get('report', metrics.get('surfaceReport')) or {}
    result['surfaceSetupMs'] = report.get('ms')
    result['modelSetupMs'] = (report.get('homeSculta') or {}).get('ms')
    return result


def add_rows(target, rows, label, override=False):
    seen = set()
    for row in rows:
        identity = case_key(row)
        require(identity not in seen, f'{label}: duplicate case {identity}')
        require(override or identity not in target, f'{label}: overlapping case {identity}; use an explicit repeat input')
        seen.add(identity)
        target[identity] = row


def collect(audits, repeats, instances, repeat_instances):
    comparisons, performance, placements, captures, histories = {}, {}, {}, {}, {}
    copies, provenance = [], []
    for group, reports in [('assets', audits), ('instances', instances),
                           ('repeat', repeats), ('repeat-instances', repeat_instances)]:
        for index, (file, data) in enumerate(reports):
            raw = f'input-audits/{group}-{index}.json'
            copies.append((file, raw))
            provenance.append({'group': group, 'file': str(file), 'copy': raw,
                               'sha256': digest(file), 'generatedAt': data.get('generatedAt'),
                               'finishedAt': data.get('finishedAt'), 'method': data.get('method'),
                               'profiles': data.get('profiles'), 'options': data.get('options'),
                               'environment': data.get('environment'), 'inputs': data.get('inputs'),
                               'sourceInputsSha256': data.get('sourceInputsSha256', data.get('reviewInputsSha256'))})
            override = group.startswith('repeat')
            if group in ('instances', 'repeat-instances'):
                if override:
                    require(all(case_key(r) in placements for r in data['comparisons']),
                            f'{file}: repeat instance is outside the supplied placement scope')
                add_rows(placements, data['comparisons'], str(file), override)
                continue
            if override:
                types = {r['type'] for r in data['comparisons']}
                homes = {r['home'] for r in data.get('cases', data['comparisons'])}
                expected = {k for k in comparisons if k[1] in types and k[0] in homes}
                supplied = {case_key(r) for r in data['comparisons']}
                require(supplied == expected and supplied == {case_key(r) for r in data.get('performance', [])},
                        f'{file}: repeat must replace the entire selected-type home/profile set, with timings')
                require(all(measured(r['variants']) for r in data['performance']),
                        f'{file}: repeat CPU timing samples missing')
            add_rows(comparisons, data['comparisons'], str(file), override)
            add_rows(performance, data.get('performance', []), str(file), override)
            for row in data.get('performance', []):
                histories.setdefault(case_key(row), []).append(
                    {'evidence': raw, 'options': data.get('options'),
                     'timing': {v: timing(row['variants'].get(v, {})) for v in ('native', 'sculta')}})
            seen = set()
            for capture in data.get('captures', []):
                identity = (*case_key(capture), capture['version'])
                require(identity not in seen and (override or identity not in captures),
                        f'{file}: duplicate capture {identity}')
                seen.add(identity)
                source = (file.parent / capture['file']).resolve()
                require(source.is_relative_to(file.parent) and source.is_file(),
                        f'Missing/invalid capture: {source}')
                name = f'renders/{group}-{index}/{capture["file"]}'
                copies.append((source, name))
                captures[identity] = {**capture, 'file': name}
    require(set(performance).issubset(comparisons), 'Timing cases without matched comparisons')
    return comparisons, performance, placements, captures, histories, copies, provenance


def reference_files(report, base):
    copies, links = [], []
    for field in ('layoutReports', 'floorplanReports'):
        for reference in report.get(field, []):
            value = reference if isinstance(reference, str) else reference['file']
            file = Path(value)
            file = (base / file).resolve() if not file.is_absolute() else file.resolve()
            require(file.is_file(), f'Missing referenced evidence: {file}')
            name = f'scenes/references/{digest(file)[:12]}-{file.name}'
            copies.append((file, name))
            links.append({'label': reference.get('label', file.name) if isinstance(reference, dict) else file.name, 'file': name})
    return copies, links


def scene_evidence(value, models, artifacts, isolated_cases):
    result = {'provided': False, 'rows': [], 'references': []}
    if not value:
        return result, []
    file = audit_file(value)
    data = read_json(file)
    require(isinstance(data.get('homes'), list), f'{file}: expected full-scene homes[] schema')
    complete = data.get('status') == 'passed' and not data.get('failures') and not data.get('diagnostics') and not data.get('smoke')
    copies, references = reference_files(data, file.parent)
    result.update(provided=True, status=data.get('status'), method=data.get('method'),
                  failures=data.get('failures', []), diagnostics=data.get('diagnostics', []),
                  references=references)
    seen = set()
    for row in data['homes']:
        home, profile = row['home'], row['profile']
        require(home in FEATURED_HOMES and (home, profile) not in seen, 'Duplicate/unsupported full-scene case')
        seen.add((home, profile))
        gates = {g['name']: g.get('pass') is True for g in row.get('gates', [])}
        snapshots, perf = row.get('snapshots', {}), row.get('performance', [])
        matched = bool(snapshots)
        replacements, sample_metrics, views = [], {}, []
        for view, pair in snapshots.items():
            a, b = pair.get('native', {}), pair.get('sculta', {})
            am, bm = a.get('metrics', {}), b.get('metrics', {})
            matched = matched and all(a.get(k) == b.get(k) and a.get(k) is not None for k in ('story', 'core')) and am.get('camera') == bm.get('camera') and am.get('camera') is not None
            integration = (bm.get('report') or {}).get('homeSculta', {})
            matched = matched and integration.get('house') == home and not integration.get('errors') and bool(integration.get('replaced'))
            current = integration.get('replaced', [])
            if not replacements:
                replacements, sample_metrics = current, bm
            elif canonical([{k: p.get(k) for k in ('rootId', 'type', 'artifact', 'sourceSha')} for p in replacements]) != canonical([{k: p.get(k) for k in ('rootId', 'type', 'artifact', 'sourceSha')} for p in current]):
                matched = False
            run = next((p for p in perf if p['view'] == view), {})
            variants = run.get('variants', {})
            valid_timers = bool(run.get('trials')) and all(not t.get('disjoint') and t.get('missing') == 0 for t in run['trials'])
            timed = measured(variants) and valid_timers and all(timing(variants.get(v, {}))['gpuElapsedMs'] is not None for v in ('native', 'sculta'))
            views.append({'view': view, 'measured': timed,
                          'geometry': {'native': geometry(am), 'sculta': geometry(bm)},
                          'timing': {v: timing(variants.get(v, {})) for v in ('native', 'sculta')}})
        timing_verified = bool(views) and all(v['measured'] for v in views)
        checked = bool(complete and row.get('pass') is True and matched and
                       gates.get('matchedCamerasStoriesCore') and gates.get('allReplacementsApplied'))
        spec_path = ROOT / 'content/houses' / f'{home}.json'
        spec = read_json(spec_path)
        metadata = ((sample_metrics.get('report') or {}).get('homeSculta') or {}).get('metadata', {})
        input_hashes = metadata.get('inputs', {})
        house_matches = input_hashes.get(f'content/houses/{home}.json') == digest(spec_path)
        expected = Counter(i['type'] for level in spec.get('levels', [])
                           for room in level.get('rooms', []) for i in room.get('items', [])
                           if i['type'] in models)
        observed = Counter(r.get('type') for r in replacements)
        verified_types = []
        for model_type, count in observed.items():
            relevant = [r for r in replacements if r.get('type') == model_type]
            hashes_match = all(r.get('artifact') in artifacts and r.get('sourceSha') == artifacts[r['artifact']]['sourceSha'] == digest(ROOT / models[model_type]['source']) for r in relevant) if model_type in models else False
            binding_checked = any(k[0] == home and k[1] == model_type and k[3] == profile for k in isolated_cases)
            if checked and timing_verified and house_matches and hashes_match and binding_checked and count == expected.get(model_type):
                verified_types.append(model_type)
        interaction = row.get('interactions') or {}
        wake, lid = interaction.get('coreWake') or {}, interaction.get('lid') or {}
        beats = interaction.get('beats') or []
        interaction_verified = bool(checked and interaction.get('pass') is True and beats and all(b.get('visible') is True and b.get('hidden') is False for b in beats)
                                    and wake.get('physicalClick') is True and wake.get('before', {}).get('power') == 0 and wake.get('after', {}).get('power') == 1
                                    and finite(wake.get('before', {}).get('ring')) and finite(wake.get('after', {}).get('ring')) and wake['after']['ring'] > wake['before']['ring']
                                    and lid.get('before') == lid.get('after') and lid.get('before') != lid.get('open'))
        extra, links = reference_files(row, file.parent)
        copies += extra
        result['rows'].append({'home': home, 'profile': profile, 'profileSettings': row.get('profiles'),
                               'matchedSceneChecksVerified': checked, 'timingMeasured': timing_verified,
                               'recordedInteractionsVerified': interaction_verified,
                               'layoutVerified': bool(checked and gates.get('layout') and (links or references)),
                               'houseSourceHashMatches': house_matches, 'observedReplacements': len(replacements),
                               'verifiedSourceTypes': verified_types,
                               'verifiedActualSourcePlacements': sum(observed[t] for t in verified_types),
                               'replacementCounts': dict(observed), 'expectedCurrentCounts': dict(expected),
                               'sourceFlagDeclarations': {a: artifacts[a].get('acceptance', {}).get('byHome', {}).get(home, {}).get('sourceEnabled') is True for a in {r.get('artifact') for r in replacements} if a in artifacts},
                               'gates': row.get('gates', []), 'views': views, 'references': links})
    for capture in data.get('captures', []):
        source = (file.parent / capture['file']).resolve()
        require(source.is_relative_to(file.parent) and source.is_file(), f'Missing/invalid scene capture: {source}')
        copies.append((source, 'scenes/captures/' + capture['file']))
    copies.append((file, 'scenes/audit.json'))
    return result, copies


def archive_generated(directory):
    existing = [directory / name for name in GENERATED_OUTPUTS if (directory / name).exists()]
    if not existing:
        return None
    folder = directory / 'previous-generated' / datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%S.%fZ')
    folder.mkdir(parents=True)
    for file in existing:
        file.rename(folder / file.name)
    return folder.relative_to(directory).as_posix()


def number(value, digits=3):
    return f'{value:.{digits}f}' if finite(value) else 'unavailable'


def pair(a, b, field, kib=False):
    return ' → '.join(number(m.get(field) / 1024, 1) if kib and finite(m.get(field))
                     else number(m.get(field), 1) if field.endswith('Ms')
                     else str(m.get(field)) if m.get(field) is not None else 'unavailable' for m in (a, b))


def timing_cell(variants, field):
    def cell(version):
        sample = variants[version].get(field)
        return f'{number(sample["median"])} / {number(sample["p95"])} (n={sample["samples"]})' if sample else 'unavailable'
    return cell('native') + ' → ' + cell('sculta')


def timing_observation(current):
    a, b = current['native']['gpuElapsedMs'], current['sculta']['gpuElapsedMs']
    if not a or not b:
        return 'GPU timing unavailable; no speed verdict'
    delta, tail = b['median'] - a['median'], b['p95'] - a['p95']
    if delta > 0:
        label = 'Small measured GPU bump; tradeoff review' if delta <= .25 else 'Measured GPU bump; review'
    else:
        label = 'No recorded GPU median bump' + ('; p95 increased' if tail > 0 else '')
    return f'{label} (median {delta:+.3f} ms, p95 {tail:+.3f} ms)'


def render_markdown(summary, rows, scenes):
    homes = ', '.join(summary['isolatedAssetHomes'])
    lines = ['# Sculta home furniture: measured review', '',
             f'Isolated asset homes: **{homes}**. {summary["types"]} measured types; {summary["timingCases"]} timing cases; {summary["captures"]} selected captures; {summary["placementChecks"]} distinct placement/profile checks.', '',
             'Only supplied cases are tested. Newly authored models/placements and other homes are not marked tested by their presence in a manifest. Source/test-home flags remain separate from production approval.', '',
             'Both variants use actual native materials and the same active generated-item batching container. Native batching is applied for real. Candidate attribute tuples are welded before indexed tangents; attributes are compacted after batching. Equal actual draw-call totals are reported as equal.', '',
             'Mobile is host-browser touch/DPR/CPU emulation on the host GPU, not a real phone or WebXR result. Pixel dimensions below are actual drawing buffers. Geometry bytes count actual attribute/index arrays, including retained parts; they exclude textures, driver allocations and other GPU memory.', '',
             '[Raw asset evidence](audit.json) · [Placement evidence](instance-audit.json) · [Methods, host and fingerprints](evidence-inputs.json) · [Image gallery](review.html)', '',
             '| Profile | Home / model | Verified isolated placements | Triangles | Buffer KiB | Asset draws | Renderer calls | Actual buffer pixels |',
             '|---|---|---:|---:|---:|---:|---:|---|']
    for row in rows:
        a, b = row['geometry']['native'], row['geometry']['sculta']
        buffers = ' → '.join(f'{m["bufferWidth"]}×{m["bufferHeight"]}' for m in (a, b))
        lines.append(f'| {row["profile"]} | {row["home"]} / {row["type"]} | {row["verifiedIsolatedPlacements"]} | {pair(a,b,"triangles")} | {pair(a,b,"geometryBytes",True)} | {pair(a,b,"drawCalls")} | {pair(a,b,"rendererCalls")} | {buffers} |')
    lines += ['', 'Placement sums below count each isolated asset independently, including retained bedding/foliage. They do not deduplicate a whole home or measure whole-scene draw calls/VRAM.', '',
              '| Home / profile | Checked placements | Triangles | Buffer KiB | Asset draws |', '|---|---:|---:|---:|---:|']
    for name, total in summary['totals'].items():
        a, b = total['native'], total['sculta']
        lines.append(f'| {name} | {total["placements"]} | {pair(a,b,"triangles")} | {pair(a,b,"geometryBytes",True)} | {pair(a,b,"drawCalls")} |')
    lines += ['', 'Timings are warmed sequential ABBA samples. Cells show native → candidate median / p95 milliseconds and valid sample counts. Fenced wall time is a separate proxy, never substituted for GPU elapsed time. Explicit repeats replace whole selected-type case sets in argument order; the last input wins even when slower. Earlier runs remain in raw evidence and timing history. Implementations may differ between runs, so these are not confidence intervals.', '',
              '| Profile | Home / model | CPU submission | GPU elapsed | Fenced wall proxy | Disjoint / missing GPU samples (native; candidate) |',
              '|---|---|---:|---:|---:|---|']
    for row in rows:
        t = row['timing']
        health = '; '.join(f'{t[v]["disjointTrials"]} / {t[v]["missingGpuSamples"]}' for v in ('native', 'sculta'))
        lines.append(f'| {row["profile"]} | {row["home"]} / {row["type"]} | {timing_cell(t,"cpuSubmissionMs")} | {timing_cell(t,"gpuElapsedMs")} | {timing_cell(t,"fencedWallProxyMs")} | {health} |')
    lines += ['', '“Small measured bump” labels a positive median delta ≤0.25 ms; it is a descriptive band, not statistical significance, an acceptance threshold or a source flag. Tail timings and whole-home tradeoffs still need review.', '',
              '| Profile | Home / model | Unique materials | Unique textures | Selected timing observation | Visual review recorded in evidence |',
              '|---|---|---:|---:|---|---|']
    for row in rows:
        a, b = row['geometry']['native'], row['geometry']['sculta']
        visual = str(row['visualReview']).replace('|', '/').replace('\n', ' ')
        lines.append(f'| {row["profile"]} | {row["home"]} / {row["type"]} | {pair(a,b,"uniqueMaterials")} | {pair(a,b,"uniqueTextures")} | {row["timingObservation"]} | {visual} |')
    repeated = [r for r in rows if len(r['timingHistory']) > 1]
    if repeated:
        lines += ['', '| Profile | Home / model | GPU medians in input order: native → candidate (ms) | Selected raw run |', '|---|---|---|---|']
        for row in repeated:
            history = ' ; '.join(' → '.join(number(h['timing'][v]['gpuElapsedMs']['median']) if h['timing'][v]['gpuElapsedMs'] else 'unavailable' for v in ('native', 'sculta')) for h in row['timingHistory'])
            raw = row['timingHistory'][-1]['evidence']
            lines.append(f'| {row["profile"]} | {row["home"]} / {row["type"]} | {history} | [{raw}]({raw}) |')
    lines += ['', 'The isolated checks compare native material objects, shader callbacks/keys, uniforms, texture resources, exact-size bounds, matched cameras and retained parts. They do not alone certify visual quality, layout, full-home interactions or source enablement.', '',
              'Source integration exists in assets/home-sculta.ts. Authored geometry is cooked offline, while native role/UV/colour/tangent transfer is initialization work at runtime. Buffer reductions do not establish a startup/load improvement. Where recorded below, surface/setup ms includes the native enrichment pass and candidate integration; it is not a separately measured UV-transfer time or total page-load time.', '']
    if not scenes['provided']:
        lines += ['No full-home scene report supplied: actual source test-home placements, scene performance, layout and interactions remain unverified here.', '']
    else:
        lines += ['[Raw full-home scene report (lossless gzip)](scenes/audit.json.gz). These are the supplied views and checks only; no missing interaction/layout gate is inferred from pass status or screenshots.', '',
                  '| Home / profile | Matched scene gates | Timings measured | Recorded story/Core interactions | Layout gate | Current house hash | Observed / verified actual source placements |',
                  '|---|---|---|---|---|---|---:|']
        for row in scenes['rows']:
            lines.append(f'| {row["home"]} / {row["profile"]} | {row["matchedSceneChecksVerified"]} | {row["timingMeasured"]} | {row["recordedInteractionsVerified"]} | {row["layoutVerified"]} | {row["houseSourceHashMatches"]} | {row["observedReplacements"]} / {row["verifiedActualSourcePlacements"]} |')
        lines += ['', '| Home / profile / view | Scene buffer KiB | Scene renderer calls | Materials | Textures | Actual buffer pixels | CPU median / p95 | GPU median / p95 | Surface/setup ms | Model setup ms |',
                  '|---|---:|---:|---:|---:|---|---:|---:|---:|---:|']
        for row in scenes['rows']:
            for view in row['views']:
                a, b = view['geometry']['native'], view['geometry']['sculta']
                buffers = ' → '.join(f'{m["bufferWidth"]}×{m["bufferHeight"]}' for m in (a, b))
                lines.append(f'| {row["home"]} / {row["profile"]} / {view["view"]} | {pair(a,b,"geometryBytes",True)} | {pair(a,b,"rendererCalls")} | {pair(a,b,"uniqueMaterials")} | {pair(a,b,"uniqueTextures")} | {buffers} | {timing_cell(view["timing"],"cpuSubmissionMs")} | {timing_cell(view["timing"],"gpuElapsedMs")} | {pair(a,b,"surfaceSetupMs")} | {pair(a,b,"modelSetupMs")} |')
        lines += ['', 'Scene buffer bytes inventory the visible geometry at each recorded view, not every loaded GPU buffer. Verified actual source placement counts require timed, matched full-home evidence, current HouseSpec/source hashes, complete per-type replacement counts and supplied isolated material checks. Flag declarations alone are never counted as measured placements. Scene material/texture counts are resource counts; they are not a new proof of full-scene identity or slider/focus behavior.', '']
    for ref in scenes['references'] + [ref for row in scenes['rows'] for ref in row['references']]:
        lines.append(f'- [{ref["label"]}]({ref["file"]})')
    lines += ['', 'This reporter never changes sourceEnabled or productionEnabled, model/source manifests, source modules or the website. Production remains disabled. Desktop notes/UI feedback are preserved; previous generated evidence is archived so older notes can be matched to their evidence.', '']
    return lines


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--audit', default='/tmp/ci-home-models-fix-20261222/audit')
    parser.add_argument('--instances', default='/tmp/ci-home-models-fix-20261222/instances/audit.json')
    for flag in ('additional-audit', 'additional-instances', 'repeat-audit', 'repeat-instances', 'layout-report'):
        parser.add_argument('--' + flag, action='append', default=[], metavar='DIR_OR_JSON' if 'audit' in flag or 'instances' in flag else 'FILE')
    parser.add_argument('--scenes', metavar='DIR_OR_JSON')
    parser.add_argument('--desktop', default=str(Path.home() / 'Desktop/Lake Cabin and Villa Sculta review - 2026-12-21'))
    args = parser.parse_args(argv)
    audits = [load_audit(p) for p in [args.audit, *args.additional_audit]]
    repeats = [load_audit(p) for p in args.repeat_audit]
    instances = [load_audit(p) for p in [args.instances, *args.additional_instances]]
    repeat_instances = [load_audit(p) for p in args.repeat_instances]
    comparisons, performance, placements, captures, histories, copies, provenance = collect(audits, repeats, instances, repeat_instances)
    authored_file, generated_file = ROOT / 'assets/models/home-sculta/manifest.json', DEST / 'generated/manifest.json'
    models = {m['type']: m for m in read_json(authored_file)['models']}
    artifacts = {a['id']: a for m in read_json(generated_file)['models'] for a in [m, *m.get('variants', [])]}
    source_hashes = {}
    for row in [*comparisons.values(), *placements.values()]:
        artifact = artifacts.get(row['after'].get('artifact'))
        require(artifact is not None, f'{case_key(row)}: missing generated artifact')
        sha = digest(ROOT / models[row['type']]['source'])
        require(artifact['sourceSha'] == sha, f'{case_key(row)}: current source/export mismatch')
        require(artifact.get('acceptance', {}).get('productionEnabled') is not True, 'Production must remain disabled')
        source_hashes[row['type']] = sha
    scenes, scene_copies = scene_evidence(args.scenes, models, artifacts, comparisons)
    copies += scene_copies
    for path in args.layout_report:
        extra, links = reference_files({'layoutReports': [str(Path(path).expanduser().resolve())]}, ROOT)
        copies += extra
        scenes['references'] += links
    rows = []
    for identity, comparison in comparisons.items():
        p = performance.get(identity, {})
        variants = p.get('variants', {})
        checked = [r for r in placements.values() if (r['home'], r['type'], r['profile']) == (comparison['home'], comparison['type'], comparison['profile'])]
        rows.append({**{k: comparison[k] for k in ('home', 'type', 'instance', 'profile')},
                     'artifact': comparison['after']['artifact'], 'currentSourceSha': source_hashes[comparison['type']],
                     'verifiedIsolatedPlacements': len(checked),
                     'geometry': {v: geometry(comparison[k]) for v, k in [('native', 'before'), ('sculta', 'after')]},
                     'timing': {v: timing(variants.get(v, {})) for v in ('native', 'sculta')},
                     'timingMeasured': measured(variants), 'timingHistory': histories.get(identity, []),
                     'timingObservation': timing_observation({v: timing(variants.get(v, {})) for v in ('native', 'sculta')}),
                     'checks': comparison['checks'], 'visualReview': p.get('visualReview', comparison.get('visualReview', 'Not recorded'))})
    rows.sort(key=lambda r: (r['profile'], r['home'], r['type'], r['instance']))
    totals = {}
    for home, profile in sorted({(r['home'], r['profile']) for r in placements.values()}):
        checked = [r for r in placements.values() if r['home'] == home and r['profile'] == profile]
        totals[f'{home}/{profile}'] = {'placements': len(checked), **{v: {metric: sum(r[side][metric] for r in checked) for metric in ('triangles', 'geometryBytes', 'drawCalls')} for v, side in [('native', 'before'), ('sculta', 'after')]}}
    homes = sorted({r['home'] for r in rows})
    flags = [{'home': h, 'artifact': a['id'], 'sourceEnabled': state.get('sourceEnabled') is True}
             for a in artifacts.values() for h, state in a.get('acceptance', {}).get('byHome', {}).items()]
    summary = {'schemaVersion': 2, 'generatedAt': max(d.get('finishedAt') or d.get('generatedAt', '') for _, d in audits + repeats + instances + repeat_instances),
               'isolatedAssetHomes': homes, 'homesWithoutAssetEvidence': [h for h in FEATURED_HOMES if h not in homes],
               'types': len({r['type'] for r in rows}), 'timingCases': sum(r['timingMeasured'] for r in rows),
               'captures': len(captures), 'placementChecks': len(placements), 'totals': totals,
               'sourceFlagDeclarations': flags, 'sceneEvidence': scenes, 'websiteBuilt': False, 'productionEnabled': False}
    required_scenes = {(r['home'], r['profile']) for r in rows}
    matched_scenes = {(r['home'], r['profile']) for r in scenes['rows'] if r['matchedSceneChecksVerified'] and r['timingMeasured'] and r['houseSourceHashMatches'] and r['observedReplacements'] > 0 and r['verifiedActualSourcePlacements'] == r['observedReplacements']}
    summary['fullHomeTested'] = bool(required_scenes) and required_scenes <= matched_scenes
    summary['fullHomeTestedScope'] = sorted('/'.join(k) for k in matched_scenes)
    summary['fullHomeInteractionsVerified'] = bool(required_scenes) and required_scenes <= {(r['home'], r['profile']) for r in scenes['rows'] if r['recordedInteractionsVerified'] and r['houseSourceHashMatches']}
    lines = render_markdown(summary, rows, scenes)
    cards = []
    for row in rows:
        identity, label = case_key(row), f'{row["home"]} · {row["type"]} · {row["profile"]}'
        images = [(v, captures.get((*identity, v), {}).get('file')) for v in ('native', 'sculta')]
        if not all(file for _, file in images):
            continue
        a, b = row['geometry']['native'], row['geometry']['sculta']
        observation = f'Buffers KiB {pair(a,b,"geometryBytes",True)}; asset draws {pair(a,b,"drawCalls")}; {row["timingObservation"]}'
        lines += [f'## {label}', '', observation, '', '| Native | Candidate |', '|---|---|',
                  f'| ![Native]({images[0][1]}) | ![Candidate]({images[1][1]}) |', '']
        cards.append(f'<section data-home="{html.escape(row["home"])}" data-profile="{html.escape(row["profile"])}"><h2>{html.escape(label)}</h2><p>{html.escape(observation)}</p><div class="pair">' + ''.join(f'<figure><a href="{html.escape(file)}"><img loading="lazy" src="{html.escape(file)}" alt="{html.escape(v+" "+label)}"></a><figcaption>{v}</figcaption></figure>' for v, file in images) + '</div></section>')
    home_options = ''.join(f'<option value="{html.escape(h)}">{html.escape(h)}</option>' for h in homes)
    profile_options = ''.join(f'<option value="{html.escape(p)}">{html.escape(p + (" (host emulation)" if p == "mobile" else ""))}</option>' for p in sorted({r['profile'] for r in rows}))
    page = '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sculta furniture evidence</title><style>*{box-sizing:border-box}body{margin:24px;font:16px/1.5 system-ui;background:#e8eeec;color:#173332}a{color:#00665d}nav{display:flex;gap:12px;flex-wrap:wrap}select{font:inherit;min-height:44px}.pair{display:grid;grid-template-columns:1fr 1fr;gap:12px}figure{margin:0}img{display:block;max-width:100%;height:auto}section{border-top:1px solid #bdcbc7;padding:20px 0}section[hidden]{display:none}@media(max-width:600px){body{margin:12px}.pair{grid-template-columns:1fr}}</style><h1>Sculta furniture evidence</h1><p>' + html.escape(f'{summary["types"]} measured types; {summary["timingCases"]} timing cases; {len(placements)} isolated placement/profile checks; {len(captures)} selected captures. Mobile is host emulation. Source flags are separate from scene verification; production remains disabled.') + '</p><p><a href="Review.md">Measurements, limits, full-home checks and layout references</a></p><nav><select id="home" aria-label="Home"><option value="">All measured homes</option>' + home_options + '</select><select id="profile" aria-label="Profile">' + profile_options + '</select></nav>' + ''.join(cards) + '<script>const home=document.getElementById("home"),profile=document.getElementById("profile");function filter(){for(const s of document.querySelectorAll("section"))s.hidden=!!(home.value&&s.dataset.home!==home.value)||s.dataset.profile!==profile.value}home.onchange=profile.onchange=filter;filter()</script></html>'
    provenance_doc = {'reports': provenance, 'currentAuthoredSourcesSha256': source_hashes,
                      'authoredManifestSha256': digest(authored_file), 'generatedManifestSha256': digest(generated_file),
                      'repeatSelection': 'Last explicitly supplied whole-case override, never the lower/faster value'}
    documents = {'Review.md': '\n'.join(lines) + '\n', 'review.html': page,
                 'performance.json': {'schemaVersion': 2, 'status': 'passed', 'rows': rows, 'sceneEvidence': scenes, 'productionEnabled': False},
                 'summary.json': summary,
                 'audit.json': {'schemaVersion': 2, 'status': 'passed', 'scope': 'supplied isolated assets', 'comparisons': list(comparisons.values()), 'performance': list(performance.values()), 'captures': list(captures.values()), 'rawReports': provenance},
                 'instance-audit.json': {'schemaVersion': 2, 'status': 'passed', 'scope': 'supplied isolated placements', 'comparisons': list(placements.values()), 'rawReports': [r for r in provenance if 'instances' in r['group']]},
                 'evidence-inputs.json': provenance_doc}
    desktop = Path(args.desktop).expanduser().resolve()
    require(desktop != DEST and not desktop.is_relative_to(DEST) and not DEST.is_relative_to(desktop),
            'Desktop and reference destinations must be separate')
    for source, _ in copies:
        require(not source.is_relative_to(DEST) and not source.is_relative_to(desktop),
                'Report inputs must be outside the replaced generated evidence')
    archived = {}
    # All input checks and document construction precede any output mutation.
    for directory in (DEST, desktop):
        directory.mkdir(parents=True, exist_ok=True)
        archived[str(directory)] = archive_generated(directory)
        for name, document in documents.items():
            (directory / name).write_text(document if isinstance(document, str) else json.dumps(document, indent=2) + '\n')
        for source, name in copies:
            target = directory / name
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(source, target)
        scene_json = directory / 'scenes/audit.json'
        if scene_json.exists():
            scene_json.with_suffix('.json.gz').write_bytes(gzip.compress(scene_json.read_bytes(), compresslevel=6, mtime=0))
    print(json.dumps({'review': str(DEST / 'Review.md'), 'desktop': str(desktop),
                      'archived': archived, 'homes': homes, 'rows': len(rows),
                      'selectedCaptures': len(captures), 'placementChecks': len(placements),
                      'scenesProvided': scenes['provided']}))


if __name__ == '__main__':
    main()
