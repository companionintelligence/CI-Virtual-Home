"""Refresh unmodified CI-Common styles; values are never recreated in local CSS."""
from pathlib import Path
from datetime import date
import argparse,hashlib,json,subprocess

out=Path(__file__).resolve().parent
root=out.parents[2]
p=argparse.ArgumentParser();p.add_argument('--fetch',action='store_true');p.add_argument('--ref',default='origin/main');p.add_argument('--repo',type=Path,default=root.parent/'CI-Common');args=p.parse_args()
def git(*cmd):return subprocess.check_output(['git','-C',str(args.repo),*cmd])
if args.fetch:subprocess.run(['git','-C',str(args.repo),'fetch','origin','main'],check=True)
commit=git('rev-parse',args.ref).decode().strip()
sources=['styles/tokens/src/tokens.css','styles/tokens/src/colorways.css','styles/tokens/src/tokens.json','styles/UI-STYLE-GUIDE.md','styles/typography.md','content/skills/ci-design-canon/SKILL.md','packages/marketing/src/styles/marketing.css','packages/marketing/src/styles/site-system.css']
record={'repository':'companionintelligence/CI-Common','ref':args.ref,'commit':commit,'retrieved':date.today().isoformat(),'files':{}}
for source in sources:
 data=git('show',f'{commit}:{source}');name=source.rsplit('/',1)[-1]
 (out/'canon'/name).write_bytes(data);record['files'][name]={'path':source,'sha256':hashlib.sha256(data).hexdigest()}
(out/'canon/source.json').write_text(json.dumps(record,indent=2)+'\n')
print('Consumed unchanged CI-Common CSS at',commit)
