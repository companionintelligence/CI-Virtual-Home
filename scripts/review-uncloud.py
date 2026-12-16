#!/usr/bin/env python3
"""Assemble an offline comparison page from audited Uncloud editions."""
import argparse
import hashlib
import json
import zipfile
from tempfile import TemporaryDirectory
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
STORY = ROOT / 'content/story'
EDITIONS = {'': 'Narrated', 'clean': 'Separate captions', 'music-effects': 'No narrator',
            'variants': 'Opening B', 'auditions': 'Voice B'}
HOMES = {'lakecabin': 'Lake Cabin', 'aurora': 'Aurora', 'mesamariposa': 'Villa Mesa Mariposa',
         'studio-loft': 'Warehouse Loft', 'seraphine': 'Seraphine'}


def read(path):
    return json.loads(path.read_text(encoding='utf-8'))


def catalog(series):
    apps = {a['id']: a for a in read(STORY / 'catalog-apps.json')['apps']}
    names = {a.get(field) for a in read(STORY / 'claims.json')['apps'] for field in ('display', 'storeName')}
    records = []
    for row in sorted(series, key=lambda r: (r['number'], list(HOMES).index(r['house']))):
        app = apps[row['app']]
        if (app['name'] != row['name'] or row['alternative'] not in app['replaces']
                or not app['inLiveStore'] or app['storySafe'] not in ('yes', 'with-caveat')):
            raise ValueError('Check catalog pairing for ' + row['app'])
        records.append(dict(row, key='{house}-{number:02d}-{app}'.format(**row), home=HOMES[row['house']],
                            inClaims=row['name'] in names, store=app['storeUrl'],
                            caveats=[c['text'] for c in app['caveats']] if app['storySafe']=='with-caveat' else [],
                            versions=[]))
    if len({r['key'] for r in records}) != 50 or len({r['app'] for r in records}) != 50:
        raise ValueError('Expected 50 distinct cuts and apps')
    return records


def versions(root, records):
    for folder in EDITIONS:
        path = root / folder
        report = read(path / 'audit.json')
        expected = {r['key']: r for r in records
                    if (folder != 'variants' or r['number'] == 1)
                    and (folder != 'auditions' or r['app'] in ('frigate','home-assistant'))}
        if (not report['ok'] or report['flagged_files'] or report['anomalies']
                or report['partial'] != (len(expected) < 50)
                or report['count'] != len(expected) or len(report['files']) != len(expected)
                or report['checks']['duration_s'] != 18):
            raise ValueError('Review the audit in ' + str(path))
        for row in report['files']:
            key = Path(row['file']).stem
            if key not in expected or row['file'] != key+'.mp4' or row['anomalies']:
                raise ValueError('Unexpected cut ' + key)
            for name, sha in [('films/'+row['file'], row['sha256']),
                              ('captions/'+key+'.vtt', row['captions']['sha256'])]:
                if hashlib.sha256((path/name).read_bytes()).hexdigest() != sha:
                    raise ValueError('Changed since audit ' + str(path/name))
            expected.pop(key)['versions'].append(folder)


def extras(root, records):
    """Archive only the selected takes and editions, excluding any stale cache entries."""
    comparisons, audio = [], []
    for folder in ('variants', 'auditions'):
        comparisons.append(Path(folder)/'audit.json')
    for record in records:
        key = record['key']
        for folder in ('variants', 'auditions'):
            if folder in record['versions']:
                comparisons.extend([Path(folder)/'films'/(key+'.mp4'), Path(folder)/'captions'/(key+'.vtt')])
        directory = Path('stems') / key
        audio.extend([directory/'cues.json', Path('mixes')/(key+'.wav'), Path('captions')/(key+'.vtt')])
        audio.extend(directory/(role+'.wav') for role in ('narrator', 'foley', 'room', 'music'))
        for take in read(root/directory/'cues.json')['takes']:
            source = (root/directory/take['file']).resolve()
            if source.parent != (root/'stems/_takes').resolve() or source.suffix != '.wav':
                raise ValueError('Unexpected take for ' + key)
            audio.append(Path('stems/_takes')/source.name)
    if (root/'stems/audio-qa.json').is_file():
        audio.append(Path('stems/audio-qa.json'))
    with TemporaryDirectory(dir=root) as temp:
        for name, files in [('comparison-cuts.zip', comparisons), ('uncloud-audio.zip', audio)]:
            target = Path(temp)/name
            with zipfile.ZipFile(target, 'w') as archive:
                for rel in sorted(set(files)):
                    archive.write(root/rel, rel)
            with zipfile.ZipFile(target) as archive:
                if archive.testzip() is not None:
                    raise ValueError('Corrupt archive ' + name)
            target.replace(root/name)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path)
    parser.add_argument('--pack', action='store_true', help='Add comparison and audio stem ZIPs')
    args = parser.parse_args()
    root = args.output
    series = read(ROOT / 'scripts/film/uncloud-series.json')
    records = catalog(series)
    versions(root, records)
    if args.pack:
        extras(root, records)
    data = dict(editions=EDITIONS, films=records, nameChecks=sum(not r['inClaims'] for r in records),
                caveatChecks=sum(bool(r['caveats']) for r in records))
    payload = json.dumps(data, ensure_ascii=False, indent=2)
    (root/'checks').mkdir(exist_ok=True)
    (root/'checks/catalog.json').write_text(payload+'\n')
    template = (ROOT/'scripts/film/review-uncloud.html').read_text()
    (root/'review.html').write_text(template.replace('/* inventory */', payload.replace('<',r'\u003c')))
    print(f"{len(records)} stories, {sum(len(r['versions']) for r in records)} verified videos, "
          f"{data['nameChecks']} missing names and {data['caveatChecks']} catalog caveats")


if __name__ == '__main__':
    main()
