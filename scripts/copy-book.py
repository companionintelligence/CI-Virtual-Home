"""Build the editorial Markdown folder and apply keyed edits to authored files."""
import argparse
import collections
import hashlib
import html
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import sys
import subprocess
from urllib.parse import quote

ROOT = Path(__file__).resolve().parents[1]
PREVIEW = 'https://codex-five-home-showcase.ci-virtual-home.pages.dev'
BOOK = {}
SOURCES = {}
USES = collections.defaultdict(list)
SHARED = {}
APPS = collections.defaultdict(list)
INDEX = collections.defaultdict(list)
FLAGS = []
STATS = collections.Counter()
LOCATIONS = collections.defaultdict(set)


def read(file):
    return (ROOT / file).read_text(encoding='utf-8')


def data(file):
    return json.loads(read(file))


def digest(s):
    return hashlib.sha256(s.encode()).hexdigest()


def clock(t):
    s = int(t)
    return f'{s // 60}:{s % 60:02}'


def key(s):
    return re.sub('[^a-z0-9]+', '-', s.lower()).strip('-')


def clean(s):
    return ' '.join(s.split())


def source(file):
    if file not in SOURCES:
        SOURCES[file] = data(file)
    return SOURCES[file]


def get(obj, path):
    for p in path:
        obj = obj[p]
    return obj


def anchor(value):
    return SHARED.get(value) or (key(value)[:38].rstrip('-')+'-'+digest(value)[:8])


class Doc:
    def __init__(self, name, title, section=None):
        assert name not in BOOK, name
        self.name = name
        self.lines = [f'# {title}', '', '[Index](../README.md) · [Shared copy](../shared.md)', '']
        BOOK[name] = self
        INDEX[section or name.split('/')[0].title()].append((title, name))

    def heading(self, title, n=2):
        self.lines.extend(['', '#' * n + ' ' + title, ''])

    def note(self, text):
        self.lines.extend([text, ''])

    def add(self, label, value, dest=None):
        if not isinstance(value, str) or not value.strip():
            return
        value = clean(value) if not dest else value
        if dest:
            assert '\n' not in value and '\r' not in value, (label, dest)
        self.lines.append((label, value, dest))
        USES[value].append((self.name, label, dest))

    def field(self, file, path, label):
        val = get(source(file), path)
        if isinstance(val, list):
            for i in range(len(val)):
                self.field(file, path + (i,), f'{label} {i+1}')
        elif isinstance(val, str):
            self.add(label, val, (file, path))

    def fields(self, file, base, labels):
        obj = get(source(file), base)
        for k, label in labels.items():
            if k in obj:
                self.field(file, base + (k,), label)


def collect_apps(directory):
    rows = {}
    for path in sorted((ROOT / 'content/story/scenes').glob('part*.tsv')):
        file = path.relative_to(ROOT).as_posix()
        table = [line.split('\t') for line in read(file).splitlines()]
        SOURCES[file] = table
        for i, row in enumerate(table):
            if not row or not row[0]:
                continue
            assert len(row) == 6 and row[0] not in rows, (file, i)
            rows[row[0]] = (file, i)
    for a in directory['stories']:
        APPS[a['place']].append((a, rows.pop(a['id'], None)))
    assert not rows, 'Missing directory entries. Rebuild the portal.'


def app_sections(doc, place):
    if not APPS[place]:
        return
    doc.heading('App stories')
    for a, loc in APPS[place]:
        slug = a['id']
        doc.heading(a['name'] + ' · ' + a['room'], 3)
        links = [f'[Open scene]({PREVIEW}/s/{quote(slug)})',
                 f'[Hub listing](https://hub.ci.computer/store/{quote(slug)})']
        if a.get('film'):
            links.append(f'[Video script](../videos/{a["film"]}.md)')
        if a.get('beat'):
            links.append('Stop `' + a['beat'] + '`')
        doc.note(' · '.join(links))
        if a.get('alternatives'):
            doc.note('Alternatives include ' + ', '.join(a['alternatives']) + '.')
        for col, (k, label) in enumerate([('hook','Question'), ('action','Action'),
                                         ('outcome','Result'), ('tip','Tip')], 2):
            if loc:
                file, i = loc
                doc.field(file, (i, col), label)
            else:
                assert a.get('film'), slug
                doc.add(label, a.get(k))
        info = SCENES['apps'][slug]
        doc.add('Hub price',info['priceLine'])
        if a['tip'] != info['disclosure']:
            doc.add('Privacy label',info['disclosure'])
        doc.add('Costs',info['costNote'])
        if a.get('license'):
            doc.add('License',a['license'])
        STATS['app stories'] += 1


def family(file, name, archived=False):
    s = source(file)
    slug, house, f = s['slug'], s['house'], s['family']
    folder = 'archive' if archived else 'houses'
    doc = Doc(f'{folder}/{slug if archived else house}.md', name + ' · ' + f['surname'])
    if archived:
        doc.note('Retired script. This version is for reference only.')
    else:
        live = SCENES['houses'][slug]
        bake = data(f'content/families/{slug}.bake.json')
        timeline = {b['id']: b for b in bake['timeline']['beats']}
        base = f'{PREVIEW}/room-creator?mode=view&house={house}&family={slug}'
        doc.note(f'[Play tour]({base}) · [Family page](../pages/family-{slug}.md) · '
                 f'[Home page](../pages/homes-{house}.md) · [App stories](#app-stories)')
        doc.note(f'{len(timeline)} stops · {clock(round(list(timeline.values())[-1]["t1"]))} estimated. '
                 'Times include the camera move. The subject is the camera target. Dialogue is marked separately.')
    doc.note(f'Script source `{file}`')
    doc.fields(file, ('family',), dict(tagline='Tagline', story='Introduction'))
    doc.fields(file, ('family','address'), dict(line='Street', place='Place'))
    if f.get('home'):
        doc.fields(file, ('family','home'), {'lede':'About the home'})
        for i, spot in enumerate(f['home']['spots']):
            doc.field(file, ('family','home','spots',i,'line'), spot['room'])
    for i, item in enumerate(f.get('day', [])):
        doc.field(file, ('family','day',i,'line'), str(item.get('at','Day')))
    doc.heading('Cast')
    people = {}
    for i, m in enumerate(s['members']):
        path = ('members',i)
        people[m['id']] = m['name']
        doc.heading(m['name'] + ' · ' + str(m.get('age','')) + ' · ' + m['role'], 3)
        doc.fields(file, path, {'work':'Work'})
        if m.get('profile'):
            doc.fields(file, path + ('profile',), {'bio':'Profile'})
        if m.get('companion'):
            c = m['companion']
            doc.note(f"\n**Agent** · {c['runtime']}")
            doc.fields(file, path + ('companion',), dict(job='Job', limits='Limits'))
    doc.heading('Tour script')
    prior = None
    chapter = {c['id']:i for i,c in enumerate(s['chapters'])}
    for i, b in enumerate(s['beats']):
        bid, p = b['id'], ('beats', i)
        if b['chapter'] != prior:
            prior = b['chapter']
            doc.heading('Chapter ' + str(chapter[prior]+1), 3)
            doc.field(file, ('chapters',chapter[prior],'title'), 'Chapter title')
        who = people.get(b.get('member'), 'Family')
        title = f'{i+1:02} · {who}'
        meta = [f'`{bid}`']
        if not archived:
            t = timeline[bid]
            shown = live['beats'][bid]
            if any(shown[k]!=b['popup'][k] for k in ('title','body')) or shown['t1']!=t['t1']:
                raise ValueError(f'Stale portal data at {slug}/{bid}. Rebuild the portal first.')
            title += f" · {clock(t['t0'])}–{clock(round(t['t1']) if i+1 == len(timeline) else t['t1'])}"
            meta.append(f'[Play stop]({base}&beat={bid})')
            resolved = bake['poses'][bid]['resolved']
            frame = bake['track']['beats'][bid]
            meta.append('Camera on ' + str(resolved.get('type') or resolved.get('role') or 'room').replace('-',' '))
            meta.append('Caption at ' + clock(shown['popupAt']))
            if slug=='iyer' and bid in ('guest-match','kids-label'):
                meta.append('Framed frog beside the bed' if bid=='guest-match' else 'RANA study beside the easel')
            if t['travel']:
                meta.append('Arrives at ' + clock(t['travel'][1]))
            warnings = []
            if resolved.get('viaFallback'):
                warnings.append('Alternate target')
            if frame.get('partial'):
                warnings.append('Partial view')
            if not frame.get('fits', True):
                warnings.append('Check crop')
            if warnings:
                FLAGS.append((name, doc.name, bid, ' · '.join(warnings)))
                meta.extend(warnings)
            STATS['tour stops'] += 1
        if b.get('anchor',{}).get('room'):
            meta.append(b['anchor']['room'].replace('-',' ').title())
        if b.get('film'):
            meta.append('Film cut')
        doc.heading(title, 4)
        doc.note(' · '.join(meta))
        doc.fields(file, p+('popup',), dict(title='Headline',body='Caption',note='Note'))
        for j,chip in enumerate(b['popup'].get('chips',[]) if archived else shown['chips']):
            doc.add(f'Chip {j+1}',chip)
        if b['popup'].get('phone'):
            doc.fields(file, p+('popup','phone'), dict(header='Phone title',rows='Phone row'))
        if b.get('say'):
            speaker = b['say']['speaker']
            doc.field(file, p+('say','text'), 'Dialogue · Agent')
        if b.get('detail'):
            doc.fields(file, p+('detail',), dict(before='Before',after='After',steps='Step',fact='Fact'))
    doc.heading('Closing')
    doc.field(file, ('closing','body'), 'Closing line')
    doc.field(file, ('closing','cta','label'), 'Button')
    doc.note('\n' + s['closing']['cta']['url'])
    for track in sorted((ROOT/file).with_suffix('').glob('film/*.vtt')) if archived else []:
        doc.heading('Previous film captions')
        doc.note(f'Original subtitle track · `{track.name}` · Kept for comparison.')
        for block in re.split(r'\n\s*\n',track.read_text()):
            lines = block.splitlines()
            for j,line in enumerate(lines):
                if '-->' in line:
                    doc.add(line.replace('-->', '–'),re.sub(r'<v ([^>]+)>',r'\1 · ', ' '.join(lines[j+1:])))
    if archived:
        return
    doc.heading('Short film')
    beats = {b['id']: (i+1,b) for i,b in enumerate(s['beats'])}
    for part in live['film']['parts']:
        num, beat = beats[part['id']]
        doc.lines.append(f"- {clock(part['at'])} · Stop {num:02} · {beat['popup']['title']}")
    doc.heading('Social videos')
    doc.note('Current short scripts from the tour. Previously rendered videos may have different wording.')
    for variant in live['variants']:
        doc.heading(variant['id'],3)
        doc.note(f"{variant['duration']:.1f}s · " + ' → '.join(p['beat'] for p in variant['parts']))
        doc.add('Hook',variant['hook'])
        for j,part in enumerate(variant['parts']):
            doc.add(f'Caption {j+1}',part['text'])
            if part.get('note'):
                doc.add(f'Note {j+1}',part['note'])
            for chip in part.get('chips', []):
                doc.add(f'Caption {j+1} chip',chip)
        for chip in variant['chips']:
            doc.add('Chip',chip)
        end = variant['end']
        doc.add('End card',end['cta'])
        doc.note('\n'+end['url'])
        doc.add('Disclosure',end['fictional'])
        for line in end['lines']:
            doc.add('Fine print',line)
        STATS['social scripts'] += 1
    doc.heading('Character ads')
    for cut in ADS.get(slug, {}).get('cuts', []):
        doc.heading('Ad · ' + cut['name'], 3)
        doc.note(' · '.join(cut['beats']) + f" · {cut['durationS']}s")
        doc.add('Hook',cut['hook']['text'])
        for j, caption in enumerate(cut['captions']):
            doc.add(f'Caption {j+1}',caption)
        for bid in cut['beats']:
            note = beats[bid][1]['popup'].get('note')
            if note:
                doc.add('On-card note',note)
        for chip in cut['chips']:
            doc.add('Chip',chip)
        doc.add('Button',cut['cta']['label'])
        doc.note('\n' + cut['cta']['url'])
        for code in cut['disclosures']:
            doc.add('Disclosure',DISCLOSURES.get(code))
        STATS['ad cuts'] += 1
    app_sections(doc, house)


def offices(places):
    file = 'content/story/office-cast-plan.json'
    for i, c in enumerate(source(file)['companies']):
        place = c['house']
        doc = Doc('offices/' + place + '.md', places[place]['name'] + ' · ' + c['name'])
        doc.note(f'[Workplace page](../pages/workplace.md) · [App stories](#app-stories)')
        doc.fields(file, ('companies',i), dict(sector='Sector',address='Address',place='Place'))
        doc.heading('Team')
        for m in c['members']:
            doc.lines.append(f"- **{m['name']}** · {m['title']} · {m['room']}")
        app_sections(doc, place)


def films(places):
    series, mix = 'scripts/film/uncloud-series.json', 'scripts/film/mix-uncloud.json'
    for i, e in enumerate(source(series)):
        app, house = e['app'], e['house']
        slug = f"{house}-{e['number']:02}-{app}"
        doc = Doc('videos/' + slug + '.md', f"{places[house]['name']} · {e['number']:02} · {e['name']}")
        doc.note(f'[House script](../houses/{house}.md) · [Interactive scene]({PREVIEW}/s/{app}) · '
                 f'[Hub listing](https://hub.ci.computer/store/{app})')
        doc.note('Alternative to ' + e['alternative'] + ' · Shots ' + ' → '.join(e['shots']))
        doc.heading('On screen')
        doc.fields(series, (i,), dict(hook='Hook',alternate='Alternate hook',subject='Subject',
                                      steps='Beat',payoff='Payoff',cta='Button'))
        doc.note('\n' + e['url'])
        doc.heading('Voiceover')
        for j, (at, _, *pronunciation) in enumerate(source(mix)[app]['lines']):
            doc.field(mix, (app,'lines',j,1), f'{at:.2f}s')
        doc.heading('Sound captions')
        for j, (a,b,_) in enumerate(source(mix)[app].get('cc',[])):
            doc.field(mix, (app,'cc',j,2), f'{a:.2f}–{b:.2f}s')
        doc.heading('Brand Studio post')
        doc.note('Draft for a cut with synthetic narration. Check the destination and voice credit against the final video.')
        post = 'scripts/film/uncloud-posts.json'
        for line in SCENES['posts'][app].split('\n\n'):
            if line == source(post)[app]:
                doc.field(post,(app,), 'Post')
            else:
                doc.add('Post',line)


def stories():
    global ADS, SCENES, DISCLOSURES
    DISCLOSURES = {x['id']: x.get('text') for x in data('content/story/claims.json')['disclosures']}
    SCENES = json.loads(subprocess.check_output(['node','--experimental-strip-types','scripts/copy-scenes.mts'],
                                               cwd=ROOT,text=True))
    ADS = data('content/story/ads.json')['families']
    directory = data('dist/story/directory.json')
    places = {p['id']:p for p in directory['places']}
    collect_apps(directory)
    for slug, spec in data('dist/story/manifest.json')['byFamily'].items():
        family('content/families/' + slug + '.json', places[spec['house']]['name'])
    offices(places)
    films(places)
    for path in sorted((ROOT/'content/families-retired').glob('*.json')):
        family(path.relative_to(ROOT).as_posix(), data(path)['house'], True)
    assert STATS['app stories'] == len(directory['stories'])


class PageText(HTMLParser):
    """Keep accessibility text and metadata separate from visible text, in page order."""
    def __init__(self, text):
        super().__init__(convert_charrefs=True)
        self.parts = collections.defaultdict(list)
        self.stack = []
        self.feed(text)
        self.close()

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag not in 'meta img br hr area base col input link param source track wbr embed'.split():
            self.stack.append(tag)
        if self.skip():
            return
        if tag == 'meta' and a.get('name',a.get('property')) in (
                'description','og:title','og:description','og:image:alt','twitter:title','twitter:description'):
            self.parts['Metadata'].append((a.get('name',a.get('property')),a.get('content')))
        for k in ('alt','title','aria-label','placeholder','aria-description'):
            if a.get(k):
                self.parts['Accessibility and tooltips'].append((k,a[k]))
        if tag == 'input' and a.get('type') in ('submit','reset','button'):
            self.parts['Page copy'].append(('Button',a.get('value')))

    def skip(self):
        return any(t in self.stack for t in ('script','style','svg','canvas','code'))

    def handle_endtag(self, tag):
        if tag in self.stack:
            del self.stack[len(self.stack)-1-self.stack[::-1].index(tag):]

    def handle_data(self, value):
        if self.skip() or not re.search(r'\w',value):
            return
        tag = next((t for t in reversed(self.stack) if t in
                    ['h1','h2','h3','h4','h5','button','a','title','option','label','summary','li','p']), 'text')
        label = {'a':'Link','p':'Text','li':'Item'}.get(tag,tag.title())
        self.parts['Metadata' if tag == 'title' else 'Page copy'].append((label,clean(value)))


def pages():
    tools = ['floorplan-graph-demo.html','video/houses/index.html','scripts/film/review-uncloud.html']
    files = sorted(p.relative_to(ROOT/'dist').as_posix() for p in (ROOT/'dist').rglob('*.html'))
    for file in files + tools:
        tool = file in tools
        page = PageText(read(file if tool else 'dist/'+file))
        name = file.removesuffix('.html').replace('/','-')
        title = next((v for label,v in page.parts['Metadata'] if label=='Title'), name)
        doc = Doc(('tools/' if tool else 'pages/')+name+'.md',title)
        if tool:
            doc.note(f'Internal tool · `{file}`')
        else:
            url = '' if name=='index' else file[:-5]
            doc.note(f'[Open page]({PREVIEW}/{url}) · `/{file}`')
        if name=='index':
            doc.note('[Edit the modal buttons](../shared.md#buttons-and-templates)')
        if file.startswith('family/'):
            slug = Path(file).stem
            house = source('content/families/'+slug+'.json')['house']
            doc.note(f'[Edit the house script](../houses/{house}.md)')
        if file.startswith('homes/'):
            doc.note(f'[Edit the house script](../houses/{Path(file).stem}.md)')
        if name in ('index','room-creator','apps','workplace'):
            doc.note('[Dynamic labels and interactions](../README.md#interface)')
        for section in ('Page copy','Metadata','Accessibility and tooltips'):
            if page.parts[section]:
                doc.heading(section)
                for label, value in page.parts[section]:
                    doc.add(label,value)
    assert files and len(INDEX['Pages']) == len(files)


# Parameterized controls keep the original JS expression intact on import.
TEMPLATES = {
    'gallery-person-app': ('portal/gallery.js', 'See how {person} uses {app}',
                           {'person':'${person}', 'app':'${app}'}),
    'home-use-case': ('assets/story/app-stories.ts', 'You could use it to {action}.',
                      {'action':'${row.action[0].toLowerCase()}${row.action.slice(1)}'}),
}
LABELS = {
    'compare-alternatives': ('assets/story/uncloud.ts', r"export const compareLabel = '([^']+)';"),
    'compare-store': ('assets/story/uncloud.ts', r"export const compareDestination = '([^']+)';"),
    'gallery-watch': ('index.html', r'<button id="watch-story"[^>]*>\s*(?:<svg.*?</svg>\s*)?([^<>\n]+?)\s*(?=<)'),
    'gallery-enter': ('index.html', r'id="detail-tour"[^>]*><span>([^<]+)'),
    'gallery-family': ('index.html', r'id="detail-story"[^>]*>([^<]+)'),
    'gallery-about': ('index.html', r'id="detail-home"[^>]*>([^<]+)'),
    'gallery-full': ('index.html', r'id="detail-full"[^>]*>([^<]+)'),
    'gallery-try': ('index.html', r'id="story-tour"[^>]*><span>([^<]+)'),
    'office-use-case': ('assets/story/app-stories.ts', r"row\.action\.slice\(1\)\}.*?\n\s*: '([^']+)';"),
}
LITERALS = collections.defaultdict(set)


def controls():
    for name,(file, _, tokens) in TEMPLATES.items():
        raw = read(file)
        matches = [m for m in re.finditer(r'`([^`\n]*)`',raw)
                   if all(v in m[1] for v in tokens.values())]
        assert len(matches)==1, name
        m = matches[0]
        val = m[1]
        for k,v in tokens.items():
            val = val.replace(v,'{'+k+'}')
        SHARED[val] = name
        LITERALS[val].add((file,m.start(1),m.end(1),'template'))
    for name,(file,pattern) in LABELS.items():
        m = re.search(pattern,read(file))
        assert m, name
        val = html.unescape(m[1])
        SHARED[val] = name
        LITERALS[val].add((file,m.start(1),m.end(1),'html' if file.endswith('html') else "'"))
    for val,k in [('See Companion Core','core-cta'),('Take the tour','take-tour')]:
        if val in USES:
            SHARED[val] = k
    doc = BOOK['pages/index.md']
    doc.heading('Modal controls')
    for val in LITERALS:
        page = BOOK['pages/workplace.md'] if SHARED[val]=='office-use-case' else (
            BOOK['pages/room-creator.md'] if SHARED[val]=='home-use-case' else doc)
        if page is not doc:
            page.heading('App story controls')
        page.add('Button',val)


def interface():
    from copy_ui import ui_strings
    for section, lines in ui_strings().items():
        doc = Doc(f'interface/{key(section)}.md',section)
        prev = None
        for file,line,value in lines:
            if file!=prev:
                doc.heading(file)
                prev = file
            for name,(template_file,_,tokens) in TEMPLATES.items():
                if file == template_file:
                    label = next(v for v,n in SHARED.items() if n == name)
                    if value.rstrip('.') == re.sub(r'\{\w+\}', '…', label).rstrip('.'):
                        value = label
            LOCATIONS[value].add((file,line))
            doc.add(f'Line {line}',value)
    doc = Doc('interface/disclosures.md','Campaign language and disclosures')
    for file in ['content/story/claims.json','content/story/claims-office.json']:
        catalog = data(file)
        for group in ['disclosures','allowedClaims']:
            for row in catalog.get(group,[]):
                if group=='allowedClaims' and not row.get('status','').startswith('ok'):
                    continue
                doc.heading(row['id'],3)
                for field in ['text','long']:
                    if row.get(field):
                        val = row[field]
                        SHARED[val] = key(row['id']+'-'+field)
                        doc.add('Approved wording',val)
                        LOCATIONS[val].add((file,row['id']))


def literals():
    """Bind only whole text nodes and UI literals with identified source locations."""
    static = ['index.html','room-creator.html','scripts/portal-front.mts','scripts/portal-pages.mts',
              'scripts/story/pages.mts','scripts/directory-pages.mts','scripts/portal-gallery.mts']
    for file in static:
        raw = read(file)
        for m in re.finditer(r'>[ \n\t]*([^<>\n]+?)[ \n\t]*<',raw):
            val = html.unescape(m[1])
            if val in USES and re.search('[a-zA-Z]{2}', val) and not re.search(r'[{}$\\]',val):
                LITERALS[val].add((file,m.start(1),m.end(1),'html'))
    offsets = {}
    for val, locs in LOCATIONS.items():
        if not re.search('[a-zA-Z]{2}',val) or re.search(r'[{}$\\]',val):
            continue
        for file,line in locs:
            if not file.endswith(('.ts','.js','.mts')) or file.endswith('fine-print.ts'):
                continue
            if file not in offsets:
                text = read(file)
                offsets[file] = (text,[0]+[i.end() for i in re.finditer('\n',text)]+[len(text)])
            raw, starts = offsets[file]
            for m in re.compile(r"""(['"`])("""+re.escape(val)+r""")\1""").finditer(raw,starts[line-1],starts[line]):
                LITERALS[val].add((file,m.start(2),m.end(2),m[1]))
    # The fallback on the gallery button must match the label in the HTML.
    for val, name in SHARED.items():
        if name=='gallery-enter':
            raw = read('portal/gallery.js')
            m = re.search(r"sample \? 'Try ' \+ app : '([^']+)';",raw)
            if m:
                assert m[1]==val
                LITERALS[val].add(('portal/gallery.js',m.start(1),m.end(1),"'"))


def build():
    stories()
    pages()
    controls()
    interface()
    literals()


# Preserve original formatting, including compact episode and mix tables.
def json_edits(raw, edits):
    obj = json.loads(raw)
    def leaves(value, path=()):
        if isinstance(value, dict):
            for k,v in value.items():
                yield from leaves(v, path+(k,))
        elif isinstance(value, list):
            for i,v in enumerate(value):
                yield from leaves(v, path+(i,))
        elif isinstance(value, str):
            yield path, value
    strings = re.finditer(r'"(?:[^"\\]|\\.)*"',raw)
    patches = []
    for path, old in leaves(obj):
        m = next(strings)
        while re.match(r'\s*:', raw[m.end():m.end()+64]):
            m = next(strings)
        assert json.loads(m[0]) == old
        if path in edits:
            patches.append((m.start(),m.end(),json.dumps(edits[path],ensure_ascii=False)))
    assert len(patches) == len(edits)
    updated = patch_text(raw,patches)
    parsed = json.loads(updated)
    assert all(get(parsed,k)==v for k,v in edits.items())
    return updated


def patch_text(text, patches):
    end = len(text)
    for a,b,new in sorted(patches, reverse=True):
        if b > end:
            raise ValueError('Overlapping edits. Check the source locations.')
        text = text[:a]+new+text[b:]
        end = a
    return text


def targets(val):
    result = set()
    for doc, label, dest in USES[val]:
        if not dest or doc.startswith('archive/') or label.startswith('Chip'):
            continue
        result.add(dest)
    return result


def controls_only(val):
    return any(file.startswith('content/story/claims') for file,_ in LOCATIONS[val])


def bindings(val):
    # Code literals must be complete labels. Exclude identifiers, short keyboard
    # constants and mixed UI / data / selector strings, even if they look readable.
    return {r for r in LITERALS[val] if r[3] in ('template','html')
            or val in SHARED or (' ' in val and re.search('[A-Za-z]{3}',val))}


def changeset(changes):
    structured, replacements = collections.defaultdict(dict), collections.defaultdict(list)
    for old,new in changes.items():
        if (not new.strip() or new!=new.strip() or re.search(r'[\x00-\x1f<>]',new)
                or '<!--' in new):
            raise ValueError(f'Check whitespace, markup, or duplicate text in {new!r}')
        for file,path in targets(old):
            structured[file][path] = new
        for file,a,b,kind in bindings(old):
            if re.search(r'[\\`$]', new):
                raise ValueError(f'Unsafe template character in {new!r}')
            val = new
            if kind=='template':
                params = TEMPLATES[SHARED[old]][2]
                if sorted(re.findall(r'\{(\w+)\}',new)) != sorted(params):
                    raise ValueError('Keep each named variable once in '+new)
                for k,v in params.items():
                    val = val.replace('{'+k+'}',v)
            elif kind=='html':
                val = html.escape(val, quote=False)
            elif kind in new:
                raise ValueError(f'Use typographic quotes in {new!r}')
            replacements[file].append((a,b,val))
    result = {}
    for file, edits in structured.items():
        raw = read(file)
        if file.endswith('.tsv'):
            rows = [line.split('\t') for line in raw.splitlines()]
            for (i,c),val in edits.items():
                rows[i][c] = val
            result[file] = '\n'.join('\t'.join(row) for row in rows)+('\n' if raw.endswith('\n') else '')
        else:
            if file == 'scripts/film/mix-uncloud.json':
                # A pronunciation override contains the whole old sentence.
                # An edited voice line must never synthesize that stale read.
                cues = json.loads(raw)
                for (app, field, n, k), val in list(edits.items()):
                    cue = cues[app][field][n]
                    if field == 'lines' and k == 1 and len(cue) == 3:
                        edits[app, field, n, 2] = val
            result[file] = json_edits(raw,edits)
    for file, edits in replacements.items():
        result[file] = patch_text(read(file),edits)
    return result


def guide():
    lines = ['# Companion homes · scripts and copy','',
             '[Villa Mesa Mariposa](houses/mesamariposa.md) · [Shared wording](shared.md) · '
             '[Review notes](review.md) · [Camera checks](framing.md)','',
             ' · '.join(f'{n} {k}' for k,n in STATS.items()),'',
             '## How to edit','',
             'Refer to digital agents by their function ("the agent" or the app name). Do not give the device or agents personal names or personality traits in marketing copy. Keep the family members as the people who ask, decide and act.','',
             '1. Open a house, office or video below. In a Markdown editor, change the words after the pencil (✎) on one line. Keep the label, pencil and line breaks.',
             '2. Follow a linked label to edit repeated wording once in [shared.md](shared.md). Keep variables like `{person}` intact. The copies beside linked labels show the current wording for context.',
             '3. In the repository run `pnpm run copy:check` to review changes, then `pnpm run copy:apply` to update authored files. Use `-- --out "/path/to/folder"` for a separate review copy.',
             '4. Rebuild the affected stories, ads, browser assets and portal. Run `pnpm run copy:export` to refresh the book, then `pnpm run copy:check`. Changes stay local until published.','',
             'Pages show the rendered text, metadata and accessibility labels. Generated views, catalog names, approved claims, the retired scripts and lines without a pencil are references. Edit the underlying script or listed source for those. Shared keys apply to matching authored wording. Video files need a new render after script edits.','',
             '## Refresh after edits','',
             'From the repository root, run these commands after applying changes. The camera bake recalculates timing. If the portal flags a stale image, refresh that image with the thumbnail or social image command it reports, then rebuild the portal.','',
             '```sh','pnpm run build','pnpm run story:validate -- --complete','pnpm run story:bake -- --all',
             'pnpm run story:ads -- --manifest','pnpm run portal:build -- --strict-families --site-url '+PREVIEW+'/',
             'pnpm run story:copy -- dist --strict','pnpm run copy:export','pnpm run copy:check','```','',
             'The scripts use Python 3, Node.js and the project dependencies. Keep `.baseline.json` with this edition. '
             'A check reports pending edits before you apply them. Apply only a trusted copy. '
             'For an exported review folder, use the same `--out` path when refreshing that folder.','',
             'Tour times are estimates from the player. Scene links open the preview. The film list points to the numbered stops above it.','']
    links = ['Houses','Offices','Pages','Interface','Videos','Tools','Archive']
    lines[4:4] = [' · '.join(f'[{section}](#{key(section)})' for section in links),'']
    for section in links:
        rows = INDEX[section]
        lines.extend(['## '+section,'',f'{len(rows)} files',''])
        for title,name in sorted(rows,key=lambda pair:pair[1] if section=='Pages' else pair[0]):
            lines.append(f'- [{title}]({name}) · `{Path(name).stem}`')
        lines.append('')
    return '\n'.join(lines)


def outputs():
    # A generated page repeating one house line is a reference to that house,
    # not a second independently authored occurrence.
    central = set()
    for val, uses in USES.items():
        count = len(targets(val)) + len(bindings(val))
        if (val in SHARED or count>1 or (not targets(val) and
            (len(uses)>1 or count or len(LOCATIONS[val])>1))):
            central.add(val)
    shared = ['# Shared copy','', '[Index](README.md)','',
              'Change a line marked ✎ here once to update its authored uses. Keys are linked from the scripts. '
              'Keep variables in braces. Reference entries include generated text and controlled names.','']
    shared.extend(['[Buttons and templates](#buttons-and-templates) · [Campaign language](#campaign-language) · '
                   '[Editable lines](#editable-lines) · [Reference wording](#reference-wording)',''])
    files = {}
    editable = {}
    def line(name,label,val):
        mark = ''
        if not controls_only(val) and (targets(val) or bindings(val)):
            mark = '✎ '
            editable[(name, len(files[name]))] = val
        files[name].append(f'- **{label}** {mark}{val}')

    files['shared.md'] = shared
    used = set()
    order = {v:i for i,v in enumerate(SHARED)}
    def section(v):
        if controls_only(v):
            return 1
        if v in SHARED:
            return 0
        return 2 if targets(v) or bindings(v) else 3
    previous = None
    groups = ['Buttons and templates','Campaign language','Editable lines','Reference wording']
    for val in sorted(central,key=lambda v:(section(v),order.get(v,1000),v.casefold(),v)):
        group = section(val)
        if group!=previous:
            shared.extend(['## '+groups[group],''])
            previous = group
        token = anchor(val)
        if token in used:
            token += '-'+digest(val)[:6]
            SHARED[val] = token
        used.add(token)
        shared.extend([f'### {token}',''])
        line('shared.md','Copy',val)
        docs = list(dict.fromkeys(x[0] for x in USES[val]))
        if len(targets(val))>1:
            shared.append(f'- Updates {len(targets(val))} authored fields')
        links = [f'[{Path(p).stem}]({p})' for p in docs[:3]]
        if len(docs)>3:
            links.append(f'+ {len(docs)-3} more files')
        shared.append('- '+ ' · '.join(links))
        if LOCATIONS[val] or LITERALS[val]:
            paths = sorted(set(p for p,_ in LOCATIONS[val])|{r[0] for r in LITERALS[val]})
            shared.append('- '+', '.join(f'`{p}`' for p in paths[:3]))
        shared.append('')
    for name,doc in BOOK.items():
        files[name] = []
        for item in doc.lines:
            if isinstance(item,str):
                if item or files[name] and files[name][-1]:
                    files[name].extend(item.split('\n'))
                continue
            label,val,dest = item
            if val in central:
                files[name].append(f'- **[{label}](../shared.md#{anchor(val)})** {val}')
            elif dest in targets(val):
                line(name,label,val)
            else:
                files[name].append(f'- **{label}** {val}')
    files['README.md'] = guide().splitlines()
    if (ROOT/'copy/review.md').is_file():
        files['review.md'] = read('copy/review.md').splitlines()
    files['framing.md'] = ['# Camera checks','', '[Index](README.md)','',
        'These are automatic frame and target flags from the camera data. A cropped close-up may be intentional. '
        'Review the linked script and play the named stop to decide.','',
        '| Home | Stop | Check |','|---|---|---|'] + [
        f'| [{n}]({p}) | `{bid}` | {warn} |' for n,p,bid,warn in FLAGS]
    if not FLAGS:
        files['framing.md'][4:] = [f"All {STATS['tour stops']} tour stops passed the framing check. No tight crops, partial views or alternate targets remain."]
    docs = {p:'\n'.join(lines).rstrip()+'\n' for p,lines in files.items()}
    for name,text in docs.items():
        for i,line in enumerate(text.splitlines()):
            if '** ✎ ' in line:
                assert editable[(name,i)] == line.split('** ✎ ',1)[1], (name,i)
    return docs, editable


def diff(folder, docs, editable):
    changed = {}
    for name, new in docs.items():
        path = folder/name
        if not path.is_file():
            raise ValueError(f'Missing {path}')
        old = path.read_text()
        if old==new:
            continue
        if len(old.splitlines())!=len(new.splitlines()):
            raise ValueError(f'{name} changed structure. Keep one line per field.')
        for i,(before,after) in enumerate(zip(new.splitlines(),old.splitlines())):
            if before==after:
                continue
            value = editable.get((name,i))
            prefix = before[:-len(value)] if value else None
            if not value or not after.startswith(prefix):
                raise ValueError(f'{name}:{i+1} is a reference. Follow the link or edit its source.')
            changed[value] = after[len(prefix):]
    return changed


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action',choices=('export','check','apply'))
    parser.add_argument('--out',type=Path,default=ROOT/'copy')
    args = parser.parse_args([a for a in sys.argv[1:] if a != '--'])
    folder = args.out.resolve()
    build()
    docs,editable = outputs()
    ledger = folder/'.baseline.json'
    baseline = {name:digest(text) for name,text in docs.items()}
    prior = data(ledger) if ledger.is_file() else {}
    if args.action=='export':
        for name in docs:
            path = folder/name
            if path.is_file() and digest(path.read_text()) not in [prior.get(name), baseline.get(name)]:
                raise ValueError(f'Pending edits in {path}. Apply or save those edits first.')
        removed = set(prior)-set(docs)
        if removed:
            raise ValueError('Retired files in this edition. Save the old copy and export to a fresh folder.')
        for name,text in docs.items():
            path = folder/name
            path.parent.mkdir(parents=True,exist_ok=True)
            path.write_text(text)
        ledger.write_text(json.dumps(baseline,indent=2,sort_keys=True)+'\n')
        print(f'Wrote {len(docs)} documents to {folder}')
    else:
        if baseline!=prior:
            raise ValueError('Source and review copy have different versions. Export a fresh folder and reconcile edits.')
        changes = diff(folder,docs,editable)
        updates = changeset(changes)
        if args.action=='check' and changes:
            for before,after in changes.items():
                print(f'{before} → {after}')
            raise ValueError(f'{len(changes)} pending edits across {len(updates)} source files.')
        if args.action=='apply' and changes:
            for file,text in updates.items():
                (ROOT/file).write_text(text)
                print('Updated',file)
            # Allow the next export to replace the edits just accepted.
            ledger.write_text(json.dumps({name:digest((folder/name).read_text()) for name in docs},
                                         indent=2,sort_keys=True)+'\n')
            print('Rebuild the affected content, then run pnpm run copy:export.')
        else:
            print(f'{len(docs)} documents match. {len(editable)} editable lines.')


if __name__=='__main__':
    try:
        main()
    except ValueError as error:
        sys.exit(str(error))
