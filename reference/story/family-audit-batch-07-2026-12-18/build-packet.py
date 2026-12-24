import collections,csv,hashlib,io,json,re,shutil
from pathlib import Path
ROOT=Path(__file__).resolve().parents[3]
OUT=ROOT/'reference/story/family-audit-batch-07-2026-12-18'
DESK=Path('/home/liam/Desktop/Featured family script review/Batch 07 - 2026-12-18')
SLUGS=['mbatha','tehrani','steyn','voss','penhallow']
cast={x['slug']:{'displayHome':x['home']} for x in json.loads((ROOT/'reference/story/family-review-program/coverage.json').read_text())['homes']}
derived=json.loads((OUT/'script-snapshot.json').read_text())
ads=json.loads((ROOT/'content/story/ads.json').read_text())['families']
catalog={a['id']:a['name'] for a in json.loads((ROOT/'content/story/catalog-apps.json').read_text())['apps']}
prices={x['slug']:x for x in json.loads((OUT/'cost-reference.json').read_text())['homes']}
localmedia=json.loads((OUT/'existing-media.json').read_text())

def j(path):return json.loads(Path(path).read_text())
def safe(v):return str(v).replace('|','\\|').replace('\n',' ')
def table(header,rows):return '\n'.join(['| '+' | '.join(header)+' |','| '+' | '.join('---' for _ in header)+' |']+['| '+' | '.join(safe(v) for v in row)+' |' for row in rows])+'\n\n'
def para(s):return str(s)+'\n\n'
def count(items):return dict(collections.Counter(x['verdict'] for x in items))
def verdicts(items):
 c=count(items);return f'{c.get("Keep",0)} / {c.get("Revise",0)} / {c.get("Verify",0)}'
def appname(b):
 ids=([b['app']['id']] if b.get('app') else [])+b.get('with',[])
 return ', '.join(f'[{catalog.get(x,x)}](https://hub.ci.computer/store/{x})' for x in ids) or 'Setup / family context'
def person_label(beat,people):
 if beat.get('member') in people:return people[beat['member']]
 caption=beat['popup']['title']+' '+beat['popup']['body']
 names=[name for name in people.values() if re.search(r'\b'+re.escape(name)+r'\b',caption)]
 return ' / '.join(names)+' (caption)' if names else 'Shared / unassigned'
def source_link(p):return f'[{p}]({ROOT/p})'
def evidence_link(value):
 value=str(value);parts=value.rsplit(':',1);line=parts[1] if len(parts)==2 and parts[1].isdigit() else None
 path=parts[0] if line else value;actual=Path(path) if path.startswith('/') else ROOT/path
 if actual.exists():return f'[{value}](<{actual.resolve()}{":"+line if line else ""}>)'
 return f'`{value}`'
allstops=[];allvideos=[];allads=[];allfindings=[];summary=[]
DESK.mkdir(parents=True,exist_ok=True)
for slug in SLUGS:
 audit=j(OUT/f'{slug}.json');story=j(ROOT/f'content/families/{slug}.json');bake=j(ROOT/f'content/families/{slug}.bake.json');screens=j(DESK/f'screenshots/{slug}/frames.json')
 home=cast[slug]['displayHome'];family=story['family']['surname'];price=prices[slug];people={m['id']:m['name'] for m in story['members']};chapters={x['id']:x for x in story['chapters']}
 bystop={x['id']:x for x in audit['stops']};byvid={x['number']:x for x in audit['videos']};byad={x['id']:x for x in audit['derivedAds']};shots={x['id']:x for x in screens['results']}
 assert len(audit['stops'])==len(story['beats'])==len(bystop) and set(bystop)=={b['id'] for b in story['beats']}
 assert set(byvid)==set(range(1,11));assert set(byad)=={a['id'] for a in ads[slug]['cuts']}
 for x in [*audit['stops'],*audit['videos'],*audit['derivedAds']]:assert x['verdict'] in ['Keep','Revise','Verify']
 existing=[x for x in localmedia if x['id'].startswith(slug+'-')]
 rows=[]
 text=para(f'# {family} · {home} · critical script review')
 text+=para('18 December 2026 · [Batch summary](README.md) · [All-home tracker](../Review%20all%20families.md)')
 text+=para('Review and recommendations only. Current source copy is quoted below. Apps, scenes, interactions and production scripts have not been rewritten in this audit.')
 text+=para(audit['overview'])
 text+=para('## Reference facts and current copy')
 text+=table(['Detail','Reference'],[
 ['Home',home],['Family / source variant',family+' · '+slug],['Estimated construction comparison',f'${price["illustrative2024ConstructionUSD"]:,}; approximately {price["interiorAreaM2"]:.0f} m² / {price["interiorAreaSqFt"]:,} sq ft of modeled indoor rooms. Historical 2024 benchmark, not a current valuation or fixed story fact. [Method](cost-reference.json).'],['Current headline',story['family']['tagline']],['Current family introduction',story['family']['story']],['Source',source_link(Path(f'content/families/{slug}.json'))],['Camera lock',source_link(Path(f'content/families/{slug}.bake.json'))],['Tour on published site',f'[Published scene](https://homes.ci.computer/room-creator?mode=view&house={story["house"]}&family={slug}) · may differ from the captured local build.']])
 text+=para('Home, cast, roles, existing apps and scene elements are retained for any later copy pass. Headlines and captions are current editorial copy, not immutable facts. Construction estimates must not be used to infer family income or a real location.')
 text+=para('## People and established interests')
 text+=table(['Person','Age / role','Work','Authored profile or interests'],[[m['name'],str(m['age'])+' / '+m['role'],m.get('work','—'),m.get('profile',{}).get('bio','Interests are established by the actions in the tour, not inferred from the name or surname.')] for m in story['members']])
 text+=para('Agent/device names and personalities in the quoted source are legacy copy to review. Recommendations use the agent, the local model, Companion Core or the software product name. Actual people retain their names.')
 text+=para('## What works')+'\n'.join('- '+x for x in audit['strengths'])+'\n\n'
 text+=para('## Findings and recommendations')
 for f in audit['findings']:
  allfindings.append({'family':slug,**f})
  text+=para(f'### {f["id"]} · {f["priority"]} · {f["location"]}')+para(f['issue'])+para('**Recommendation:** '+f['recommendation'])
  if f.get('evidence'):text+=para('**Evidence:** '+'; '.join(evidence_link(x) for x in f['evidence']))
 text+=para('## Every stop: fixed scene and app details')+para('The person column uses the authored member when present. For shared legacy beats, it lists only cast members named in the caption, marked “caption”; it does not change tour attribution.')
 for i,b in enumerate(story['beats']):
  review=bystop[b['id']];pose=bake['poses'][b['id']]['resolved'];role=pose.get('type') or pose.get('role') or 'scene';chapter=chapters[b['chapter']]
  panel=bool(shots[b['id']]['desktop'].get('details'));active=role.replace('-',' ')+('; More expands text' if panel else '; caption navigation only')
  scene=chapter['title']+'; '+b.get('camera',{}).get('framing','existing')+' view of '+role.replace('-',' ')
  row={'family':slug,'home':home,'estimatedConstructionUSD':price['illustrative2024ConstructionUSD'],'stop':i+1,'id':b['id'],'headline':b['popup']['title'],'person':person_label(b,people),'app':catalog.get(b.get('app',{}).get('id'),'Setup / shared context'),'appId':b.get('app',{}).get('id',''),'use':b.get('capability','Approved setup or family context'),'sceneDescription':scene,'activeElement':active,'caption':b['popup']['body'],**{k:review.get(k,'') for k in ['verdict','characterFit','appFit','sceneFit','issue','recommendation']},'findings':'; '.join(review.get('findings',[])),'desktop':f'screenshots/{slug}/{shots[b["id"]]["desktop"]["file"]}','mobile':f'screenshots/{slug}/{shots[b["id"]]["mobile"]["file"]}'}
  allstops.append(row);rows.append([f'{i+1:02} `{b["id"]}`',b['popup']['title'],appname(b),row['person'],row['use'],scene,active,review['verdict'],review['recommendation']])
 text+=table(['Stop','Headline','App','Person','Use','Scene description','Active element','Verdict','Recommendation'],rows)
 text+=para('## Current script and screenshots at every stop')
 text+=para('All screenshots come from the current local build. A “More” before/after pair proves only that the detail panel opens. No home in this batch has a dedicated prop demo. Other screenshots show desktop/mobile caption views, not invented app or furniture interactions.')
 for i,b in enumerate(story['beats']):
  rev=bystop[b['id']];ss=shots[b['id']];text+=para(f'### {i+1:02} · {b["popup"]["title"]}')+para(f'`{b["id"]}` · **{rev["verdict"]}**')
  text+=para('**Current caption:** '+b['popup']['body'])
  if b.get('say'):text+=para('**Agent dialogue (current source):** '+b['say']['text'])
  if b.get('detail'):
   det=b['detail'];text+=table(['Current detail','Copy'],[[k.capitalize(),' → '.join(v) if isinstance(v,list) else v] for k,v in det.items()])
  text+=table(['Check','Assessment'],[['Character',rev['characterFit']],['App',rev['appFit']],['Scene',rev['sceneFit']],['Issue',rev['issue']],['Recommendation',rev['recommendation']]])
  if ss['desktop'].get('details'):
   ir=[]
   for layout in ['desktop','mobile']:
    base=f'screenshots/{slug}/';ir.append([layout.capitalize(),f'![{layout} before details]({base+ss[layout]["file"]})',f'![{layout} after details]({base+ss[layout]["details"]["file"]})'])
   text+=table(['Layout','Before opening More','After opening More'],ir)
  else:text+=table(['Desktop caption view','Mobile caption view'],[[f'![Desktop scene](screenshots/{slug}/{ss["desktop"]["file"]})',f'![Mobile scene](screenshots/{slug}/{ss["mobile"]["file"]})']])
 text+=para('## Closing review')+para('**Current closing:** '+story['closing']['body'])+para('**'+audit['closingReview']['verdict']+':** '+audit['closingReview']['issue'])+para('**Recommendation:** '+audit['closingReview']['recommendation'])
 text+=para('## Ten derived scene-video scripts')
 text+=para('These are current plans cut from the tour. They are not ten newly rendered, independently voiced UnCloud episodes. Their issues generally inherit the source-stop issues. A short intentional excerpt is distinguished from a contradiction.')
 for num,v in enumerate(derived['houses'][slug]['variants'],1):
  rev=byvid[num];allvideos.append({'family':slug,'home':home,'number':num,**v,**{k:rev.get(k) for k in ['verdict','issue','recommendation','findings']}})
  text+=para(f'### {num:02} · {v["hook"]}')+para(f'`{v["id"]}` · {v["duration"]:.2f} s · **{rev["verdict"]}**')
  text+=table(['Source stop','Current caption','App labels','On-card note'],[[part['beat'],part['text'],', '.join(part.get('chips',[])),part.get('note') or '—'] for part in v['parts']])
  text+=para('**Issue:** '+rev['issue'])+para('**Recommendation:** '+rev['recommendation'])
 text+=para('## Character ads')
 for a in ads[slug]['cuts']:
  rev=byad[a['id']];allads.append({'family':slug,**a,'verdict':rev['verdict'],'issue':rev['issue'],'recommendation':rev['recommendation']})
  text+=para(f'### {a["name"]} · {a["id"]}')+para('**Current hook:** '+a.get('hook',{}).get('text','—'))
  text+=para('**Current captions:** '+' '.join(a.get('captions',[])))+para('**'+rev['verdict']+':** '+rev['issue'])+para('**Recommendation:** '+rev['recommendation'])
 for m in existing:
  text+=para('**Existing stale reference:** [Open video](<'+m['file']+'>). Silent 360 × 640 video; its recorded plan hash differs from today’s plan. [Extracted reference frames](video-frames/'+Path(m['sheet']).name+').')
 text+=para('## Short-film selection')
 fr=audit['filmReview'];text+=para('**'+fr['verdict']+':** '+fr['issue'])+para('**Recommendation:** '+fr['recommendation'])
 text+=table(['Selected stop','Current caption'],[[part['id'],next(b['popup']['body'] for b in story['beats'] if b['id']==part['id'])] for part in derived['houses'][slug]['film']['parts']])
 text+=para('## Recommended next update')+'\n'.join('- '+x for x in audit['nextUpdate'])+'\n\n'
 text+=para('## Product evidence')
 for source in audit['sources']:text+=para(f'- [{source["label"]}]({source["url"]}): {source["verifies"]}')
 text+=para('## Limits')+'\n'.join('- '+x for x in audit['limits'])+'\n\n'
 text+=para('[Desktop contact sheet](contact-sheets/'+slug+'-desktop.jpg) · [Mobile contact sheet](contact-sheets/'+slug+'-mobile.jpg)')
 (DESK/f'{slug}.md').write_text(text)
 # Repository review shares the full editorial content; Desktop-only image paths are replaced with absolute paths.
 repo=text.replace('](screenshots/',']('+str(DESK/'screenshots')+'/').replace('](contact-sheets/',']('+str(DESK/'contact-sheets')+'/').replace('](video-frames/',']('+str(DESK/'video-frames')+'/')
 repo=repo.replace('../Review%20all%20families.md','../family-review-program/README.md')
 repo=re.sub(r'\]\((/[^)<>]* [^)<>]*)\)',lambda m:'](<'+m[1]+'>)',repo)
 (OUT/f'{slug}.md').write_text(repo)
 summary.append({'family':slug,'surname':family,'home':home,'stops':len(story['beats']),'stopVerdicts':count(audit['stops']),'sceneScripts':10,'sceneScriptVerdicts':count(audit['videos']),'characterAds':len(audit['derivedAds']),'findings':len(audit['findings']),'headline':story['family']['tagline'],'overview':audit['overview'],'nextUpdate':audit['nextUpdate']})

for name,rows in [('all-stops.csv',allstops),('videos.csv',allvideos),('character-ads.csv',allads)]:
 data=[]
 for x in rows:data.append({k:(json.dumps(v,ensure_ascii=False) if isinstance(v,(dict,list)) else v) for k,v in x.items()})
 buf=io.StringIO();w=csv.DictWriter(buf,fieldnames=list(dict.fromkeys(k for x in data for k in x)));w.writeheader();w.writerows(data)
 (OUT/name).write_text(buf.getvalue());(DESK/name).write_text('\ufeff'+buf.getvalue())
for name,rows in [('summary.json',summary),('findings.json',allfindings),('derived-cuts.json',allvideos),('character-ads.json',allads)]:
 (OUT/name).write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')
for n in ['cost-reference.json','capture-coverage.json','inputs.json','existing-media.json']:
 shutil.copy2(OUT/n,DESK/n)
print(f'Built {len(summary)} complete review files, {len(allstops)} stop rows, {len(allvideos)} scene scripts, {len(allads)} character ads and film reviews.')
