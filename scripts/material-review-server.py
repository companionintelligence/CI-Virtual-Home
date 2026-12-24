#!/usr/bin/env python3
"""Loopback-only site preview and durable shader-review notes."""
import argparse,json,os,tempfile,threading,subprocess,shutil
from datetime import datetime,timezone
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit,unquote
root=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser();parser.add_argument('--site',default=str(root));parser.add_argument('--port',type=int,default=8938);parser.add_argument('--review',default=str(root/'reference/design/featured-surfaces-2026-12-20'));parser.add_argument('--mirror');parser.add_argument('--model-source-overlays',action='store_true');parser.add_argument('--node',default=shutil.which('node'));args=parser.parse_args()
site=Path(args.site).resolve();review=Path(args.review).resolve();mirror=Path(args.mirror).resolve() if args.mirror else None
prefix='/reference/design/featured-surfaces-2026-12-20/';lock=threading.Lock()
# Offline authoring artifacts only. Runtime assets still come from --site; this
# never compiles or modifies that site, and never exposes arbitrary filesystem paths.
model_routes={
 '/reference/design/home-sculta-pilot-2026-12-21/':root/'reference/design/home-sculta-pilot-2026-12-21',
 '/reference/design/featured-layout-review-2026-12-22/':root/'reference/design/featured-layout-review-2026-12-22',
 '/assets/models/home-sculta/':root/'assets/models/home-sculta',
 '/__native-site/':site,
}
# Only the isolated model-review service may evaluate these source modules.
# Type syntax is stripped in memory; no website build or JS file is emitted.
module_names={'home-model-geometry','home-sculta','home-sculta-data','featured-surfaces','site-build','site-planting','viewer'}
module_cache={};module_lock=threading.Lock()
def atomic(path,data):
 path.parent.mkdir(parents=True,exist_ok=True)
 with tempfile.NamedTemporaryFile(mode='w',dir=path.parent,prefix='.material-review-',suffix='.tmp',delete=False,encoding='utf-8') as f:
  f.write(data);name=f.name
 try:os.replace(name,path)
 finally:
  if os.path.exists(name):os.unlink(name)
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(site),**kw)
 def end_headers(self):self.send_header('Cache-Control','no-store');super().end_headers()
 def translate_path(self,path):
  url=unquote(urlsplit(path).path)
  if args.model_source_overlays and url in {'/room-creator','/room-creator.html'}:return str(root/'room-creator.html')
  source_home=url.removeprefix('/__review-source/') if url.startswith('/__review-source/') else url.lstrip('/') if args.model_source_overlays else ''
  if source_home in {f'content/houses/{h}.json' for h in ['lakecabin','mesamariposa','aurora','seraphine','studio-loft']}:return str(root/source_home)
  if url.startswith('/__review-source/assets/'):
   target=(site/url.removeprefix('/__review-source/')).resolve()
   if site not in target.parents:return str(site/'.missing')
   return str(target)
  if url.startswith(prefix):
   target=(review/url[len(prefix):]).resolve()
   if target!=review and review not in target.parents:return str(review/'.missing')
   return str(target)
  for mount,folder in model_routes.items():
   if url.startswith(mount):
    target=(folder/url[len(mount):]).resolve()
    if target!=folder and folder not in target.parents:return str(folder/'.missing')
    return str(target)
  return super().translate_path(path)
 def respond(self,status,obj):
  body=json.dumps(obj,ensure_ascii=False).encode();self.send_response(status);self.send_header('Content-Type','application/json; charset=utf-8');self.send_header('Content-Length',str(len(body)));self.end_headers();self.wfile.write(body)
 def do_GET(self):
  url=unquote(urlsplit(self.path).path)
  module=url.removeprefix('/__review-source/assets/') if url.startswith('/__review-source/assets/') else url.removeprefix('/assets/') if args.model_source_overlays and url.startswith('/assets/') else ''
  if module.endswith('.js') and module[:-3] in module_names:
   name=module[:-3];source=root/'assets'/f'{name}.ts'
   if not source.exists():return self.respond(503,{'error':'The isolated source model is still being prepared.'})
   stamp=(source.stat().st_mtime_ns,source.stat().st_size)
   try:
    with module_lock:
     cached=module_cache.get(name)
     if not cached or cached[0]!=stamp:
      result=subprocess.run([args.node,'--experimental-strip-types',str(root/'scripts/home-model-review-source.mts'),f'assets/{name}.ts'],capture_output=True,check=True,timeout=30)
      cached=(stamp,result.stdout);module_cache[name]=cached
    body=cached[1];self.send_response(200);self.send_header('Content-Type','text/javascript; charset=utf-8');self.send_header('Content-Length',str(len(body)));self.end_headers();self.wfile.write(body);return
   except (OSError,subprocess.SubprocessError):return self.respond(503,{'error':'Could not evaluate the isolated model adapter.'})
  if urlsplit(self.path).path=='/__material_review':
   with lock:
    file=review/'material-feedback.json';data=json.loads(file.read_text()) if file.exists() else {}
   return self.respond(200,data)
  return super().do_GET()
 def do_POST(self):
  if urlsplit(self.path).path!='/__material_review':return self.respond(404,{'error':'Not found'})
  origin=self.headers.get('Origin');allowed={f'http://127.0.0.1:{args.port}',f'http://localhost:{args.port}'}
  if origin not in allowed:return self.respond(403,{'error':'Review settings must be saved from this local preview.'})
  try:
   length=int(self.headers.get('Content-Length','0'))
   if not 0<length<=8*1024*1024:return self.respond(413,{'error':'Review data must be under 8 MiB.'})
   data=json.loads(self.rfile.read(length));assert isinstance(data,dict)
   data['savedAt']=datetime.now(timezone.utc).isoformat();text=json.dumps(data,ensure_ascii=False,indent=2)+'\n'
   with lock:
    atomic(review/'material-feedback.json',text)
    if mirror:atomic(mirror/'material-feedback.json',text)
   return self.respond(200,{'saved':True,'savedAt':data['savedAt']})
  except (ValueError,AssertionError,UnicodeError):return self.respond(400,{'error':'Expected a JSON review object.'})
  except OSError:return self.respond(500,{'error':'Could not save the review locally.'})
print(f'Material review: http://127.0.0.1:{args.port}{prefix}materials.html',flush=True)
ThreadingHTTPServer(('127.0.0.1',args.port),Handler).serve_forever()
