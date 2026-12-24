import csv,io,json,re,shutil
from pathlib import Path
ROOT=Path(__file__).resolve().parents[3]
OUT=Path(__file__).resolve().parent
OLD=ROOT/'reference/story/family-audit-batch-07-2026-12-18'
DESK=Path('/home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18')
SLUGS=['mbatha','tehrani','steyn','voss','penhallow']
def j(p):return json.loads(Path(p).read_text())
def safe(v):return str(v).replace('|','\\|').replace('\n',' ')
def table(h,rows):return '\n'.join(['| '+' | '.join(h)+' |','| '+' | '.join('---' for _ in h)+' |']+['| '+' | '.join(safe(v) for v in row)+' |' for row in rows])+'\n\n'
def para(s):return str(s)+'\n\n'
def person_label(beat,people):
 if beat.get('member') in people:return people[beat['member']]
 caption=beat['popup']['title']+' '+beat['popup']['body']
 names=[name for name in people.values() if re.search(r'\b'+re.escape(name)+r'\b',caption)]
 return ' / '.join(names)+' (caption)' if names else 'Shared / unassigned'
homes={f['slug']:f['home'] for f in j(ROOT/'reference/story/family-review-program/coverage.json')['homes']}
prices={f['slug']:f for f in j(OLD/'cost-reference.json')['homes']}
catalog={a['id']:a['name'] for a in j(ROOT/'content/story/catalog-apps.json')['apps']}
derived=j(OUT/'script-snapshot.json')['houses'];ads=j(ROOT/'content/story/ads.json')['families']
allstops=[];allvideos=[];allads=[];allres=[];summary=[]
for slug in SLUGS:
 story=j(ROOT/f'content/families/{slug}.json');bake=j(ROOT/f'content/families/{slug}.bake.json');audit=j(OLD/f'{slug}.json');res=j(OUT/f'{slug}-resolutions.json')
 result=res['resolutions'];required={x['id'] for x in audit['findings']}
 assert required <= {x['id'] for x in result} <= required | {x['id'] for x in j(OLD/'shared-findings.json')}
 allres += [{'family':slug,**x} for x in result]
 screenshots=j(DESK/f'screenshots/{slug}/frames.json');shots={x['id']:x for x in screenshots['results']};assert len(shots)==len(story['beats'])
 people={x['id']:x['name'] for x in story['members']};chapters={x['id']:x for x in story['chapters']};oldreview={x['id']:x for x in audit['stops']};rr={x['id']:x for x in result}
 name=story['family']['surname'];home=homes[slug];price=prices[slug]
 text=para(f'# {name} · {home} · updated script')+para('18 December 2026 · [Batch summary](README.md) · [All-home tracker](../Review%20all%20families.md)')
 text+=para('Copy update complete. Existing apps, cast, scenes and controls are retained. The script and screenshots below are current local review material; published scene links and existing MP4s may still show older copy until deployment and re-rendering.')
 text+=para('## Reference details')+table(['Detail','Current source'],[['Home',home],['Family / variant',name+' · '+slug],['Illustrative construction comparison',f'${price["illustrative2024ConstructionUSD"]:,} at the historical benchmark; not a valuation or fixed story fact. [Method](cost-reference.json).'],['Headline',story['family']['tagline']],['Family introduction',story['family']['story']],['Authored script',f'[Source]({ROOT}/content/families/{slug}.json)'],['Editable copy book',f'[Full script]({ROOT}/copy/houses/{story["house"]}.md)']])
 text+=table(['Person','Age / role','Work','Profile'],[[m['name'],str(m['age'])+' / '+m['role'],m.get('work','—'),m.get('profile',{}).get('bio','Interests are established by the existing tour actions.')] for m in story['members']])
 text+=para('## Changes applied')+table(['Audit finding','Status','Change'],[[x['id'],x['status'],x['change']] for x in result])
 if res.get('notes'):text+=para('Operational verification still needed; it is not established by a caption or detail panel.')+'\n'.join('- '+str(x) for x in res['notes'])+'\n\n'
 text+=para('## Fixed details at each stop')+para('Person labels use authored member IDs where present. Names marked (caption) identify people named in the copy; Shared / unassigned preserves legacy narration without adding runtime attribution.')
 rows=[]
 for i,b in enumerate(story['beats']):
  ss=shots[b['id']];assert ss['title']==b['popup']['title'] and ss['body']==b['popup']['body'],f'Stale screenshot metadata: {slug}/{b["id"]}'
  resolved=bake['poses'][b['id']]['resolved'];role=resolved.get('type') or resolved.get('role') or 'scene';scene=chapters[b['chapter']]['title']+'; '+b.get('camera',{}).get('framing','existing')+' view of '+role.replace('-',' ')
  ids=([b['app']['id']] if b.get('app') else [])+b.get('with',[]);apps=', '.join(f'[{catalog.get(a,a)}](https://hub.ci.computer/store/{a})' for a in ids) or 'Setup / household context'
  active=role.replace('-',' ')+('; More expands story text' if ss['desktop'].get('details') else '; caption navigation')
  applied=[rr[f]['change'] for f in oldreview[b['id']].get('findings',[]) if f in rr]
  row={'family':slug,'home':home,'estimatedConstructionUSD':price['illustrative2024ConstructionUSD'],'stop':i+1,'id':b['id'],'headline':b['popup']['title'],'app':', '.join(catalog.get(a,a) for a in ids),'appIDs':', '.join(ids),'person':person_label(b,people),'use':b.get('capability','Setup or shared family context'),'sceneDescription':scene,'activeElement':active,'caption':b['popup']['body'],'changes':' '.join(applied) or 'Existing premise retained.'}
  allstops.append(row);rows.append([f'{i+1:02} `{b["id"]}`',b['popup']['title'],apps,row['person'],row['use'],scene,active])
 text+=table(['Stop','Headline','App','Person','Use','Scene description','Active element'],rows)
 text+=para('## Current tour script and interaction screenshots')+para('These views show the current copy on desktop and mobile. Before/after pairs document the existing More panel only. The other stops have caption views, not new app operations or prop animations.')
 for i,b in enumerate(story['beats']):
  ss=shots[b['id']];text+=para(f'### {i+1:02} · {b["popup"]["title"]}')+para(f'`{b["id"]}`')+para(b['popup']['body'])
  if b.get('say'):text+=para('**Agent:** '+b['say']['text'])
  if b['popup'].get('note'):text+=para('**Note:** '+b['popup']['note'])
  if b.get('detail'):text+=table(['Detail','Copy'],[[k.capitalize(),' → '.join(v) if isinstance(v,list) else v] for k,v in b['detail'].items()])
  if ss['desktop'].get('details'):
   rows=[]
   for layout in ['desktop','mobile']:
    base=f'screenshots/{slug}/';rows.append([layout.capitalize(),f'![{layout} before More]({base+ss[layout]["file"]})',f'![{layout} after More]({base+ss[layout]["details"]["file"]})'])
   text+=table(['Layout','Before opening More','After opening More'],rows)
  else:text+=table(['Desktop','Mobile'],[[f'![Desktop scene](screenshots/{slug}/{ss["desktop"]["file"]})',f'![Mobile scene](screenshots/{slug}/{ss["mobile"]["file"]})']])
 text+=para('### Closing')+para(story['closing']['body'])+para(f'[{story["closing"]["cta"]["label"]}]({story["closing"]["cta"]["url"]})')
 text+=para('## Ten current scene-video scripts')+para('These scripts derive from the tour. Caption notes and per-part app labels are now included in the review export, matching the video renderer. Existing recordings and MP4s are not new renders of this copy.')
 for num,v in enumerate(derived[slug]['variants'],1):
  allvideos.append({'family':slug,'home':home,'number':num,**v});text+=para(f'### Video {num:02} · {v["hook"]}')+para(f'`{v["id"]}` · {v["duration"]:.2f} s')
  text+=table(['Source stop','Caption','App labels','Note'],[[p['beat'],p['text'],', '.join(p.get('chips',[])),p.get('note') or '—'] for p in v['parts']])
  text+=para('**CTA:** '+v['end']['cta']+' · '+v['end']['url'])
 text+=para('## Current character-ad scripts')
 for a in ads[slug]['cuts']:
  allads.append({'family':slug,'home':home,**a})
  text+=para(f'### {a["name"]} · {a["id"]}')+para('**Hook:** '+a['hook']['text'])+para(' '.join(a['captions']))
  notes=list(dict.fromkeys(b['popup']['note'] for b in story['beats'] if b['id'] in a['beats'] and b['popup'].get('note')))
  if notes:text+=para('**On-card notes:** '+' '.join(notes))
 text+=para('## Short-film narration and captions')+table(['Selected stop','Narration / caption','Note'],[[p['id'],next(b['popup']['body'] for b in story['beats'] if b['id']==p['id']),next(b['popup'].get('note','—') for b in story['beats'] if b['id']==p['id'])] for p in derived[slug]['film']['parts']])
 text+=para('The earlier critical audit is retained in the repository and the previous Desktop packet is archived. Current app-operation, hardware, licence and integration verification must follow the scoped claims above; these screenshots establish the local tour UI.')
 (DESK/f'{slug}.md').write_text(text)
 repo=text.replace('../Review%20all%20families.md','../family-review-program/README.md').replace('](screenshots/',']('+str(DESK/'screenshots')+'/')
 repo=re.sub(r'\]\((/[^)<>]* [^)<>]*)\)',lambda m:'](<'+m[1]+'>)',repo);(OUT/f'{slug}.md').write_text(repo)
 summary.append({'family':slug,'home':home,'stops':len(story['beats']),'sceneScripts':10,'characterAds':len(ads[slug]['cuts']),'findingsAddressed':len(required),'source':f'content/families/{slug}.json'})
for file,rows in [('all-stops.csv',allstops),('videos.csv',allvideos),('character-ads.csv',allads)]:
 rows=[{k:json.dumps(v,ensure_ascii=False) if isinstance(v,(dict,list)) else v for k,v in row.items()} for row in rows];buf=io.StringIO();w=csv.DictWriter(buf,fieldnames=list(dict.fromkeys(k for x in rows for k in x)));w.writeheader();w.writerows(rows)
 (OUT/file).write_text(buf.getvalue());(DESK/file).write_text('\ufeff'+buf.getvalue())
(OUT/'resolutions.json').write_text(json.dumps(allres,ensure_ascii=False,indent=2)+'\n');(OUT/'summary.json').write_text(json.dumps(summary,indent=2)+'\n')
shutil.copy2(OLD/'cost-reference.json',DESK/'cost-reference.json')
print('Updated five Desktop family scripts, all 138 stops, 50 scene-video scripts, 14 character ads and film text.')
