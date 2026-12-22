"""Run after the portal build. Test the Markdown import entirely in memory."""
import json
from pathlib import Path
import runpy
import tempfile
import unittest

book = runpy.run_path(str(Path(__file__).with_name('copy-book.py')))
book['build']()
docs, editable = book['outputs']()


class CopyTest(unittest.TestCase):
    def test_complete(self):
        families = book['data']('dist/story/manifest.json')['byFamily']
        self.assertEqual(len(families), len(book['INDEX']['Houses']))
        self.assertEqual(len(book['INDEX']['Pages']), len(list((book['ROOT']/'dist').rglob('*.html'))))
        self.assertEqual(book['STATS']['social scripts'], 10*len(families))
        self.assertEqual(len(book['INDEX']['Videos']), len(book['data']('scripts/film/uncloud-series.json')))
        for slug, spec in families.items():
            doc = docs[f"houses/{spec['house']}.md"]
            for beat in book['data']('dist/'+spec['story'])['beats']:
                for field in ('title','body'):
                    self.assertIn(beat['popup'][field],doc)

    def test_round_trip(self):
        with tempfile.TemporaryDirectory() as tmp:
            folder = Path(tmp)
            for path, text in docs.items():
                (folder/path).parent.mkdir(exist_ok=True,parents=True)
                (folder/path).write_text(text)
            old = next(v for v,k in book['SHARED'].items() if k=='gallery-watch')
            label = next(v for v in book['USES'] if len(book['targets'](v))>5 and
                         any(x[1]=='Headline' for x in book['USES'][v]))
            edited = {old:'View this story',label:'Shared headline'}
            # A line after a URL and a blank line catches off-by-one numbering.
            path = 'videos/lakecabin-01-frigate.md'
            voice = next(v for (p,i),v in editable.items() if p==path and 's** ✎' in docs[p].splitlines()[i])
            edited[voice] = 'A voiceover update.'
            post = book['data']('scripts/film/uncloud-posts.json')['frigate']
            edited[post] = 'Noor chose Frigate over Ring for the deck camera.'
            compare = next(v for v,k in book['SHARED'].items() if k=='compare-alternatives')
            edited[compare] = 'Explore alternatives'
            for name in ('shared.md',path):
                text = docs[name]
                for a,b in edited.items():
                    text = text.replace('✎ '+a+'\n','✎ '+b+'\n')
                (folder/name).write_text(text)
            updates = book['changeset'](book['diff'](folder,docs,editable))
            self.assertIn(edited[old],updates['index.html'])
            self.assertIn(edited[compare],updates['assets/story/uncloud.ts'])
            self.assertEqual(json.loads(updates['scripts/film/uncloud-posts.json'])['frigate'],edited[post])
            self.assertIn(edited[voice],updates['scripts/film/mix-uncloud.json'])
            for file,field in book['targets'](label):
                self.assertEqual(book['get'](json.loads(updates[file]),field),edited[label])
            (folder/path).write_text('Changed structure\n')
            with self.assertRaises(ValueError):
                book['diff'](folder,docs,editable)

    def test_scene_notes_survive_review_export(self):
        checked = 0
        for slug, live in book['build'].__globals__['SCENES']['houses'].items():
            family = book['data'](f'content/families/{slug}.json')
            beats = {b['id']: b for b in family['beats']}
            doc = docs[f"houses/{family['house']}.md"]
            for variant in live['variants']:
                for part in variant['parts']:
                    note = beats[part['beat']]['popup'].get('note')
                    self.assertEqual(part['note'], note)
                    if note:
                        self.assertIn(note, doc)
                        checked += 1
        self.assertGreater(checked, 0, 'exercise real qualifications, not an empty export')

    def test_requires_variables(self):
        label = next(v for v,k in book['SHARED'].items() if k=='gallery-person-app')
        with self.assertRaises(ValueError):
            book['changeset']({label:'Watch {person}'})
        with self.assertRaises(ValueError):
            book['changeset']({label:'<script>{person} {app}</script>'})

    def test_edited_voiceover_replaces_old_pronunciation(self):
        path = 'scripts/film/mix-uncloud.json'
        old = book['data'](path)['immich']['lines'][1]
        self.assertEqual(len(old), 3)
        new = 'Noor picked Immich over Google Photos.'
        cue = json.loads(book['changeset']({old[1]:new})[path])['immich']['lines'][1]
        self.assertEqual(cue, [old[0], new, new])


if __name__=='__main__':
    unittest.main()
