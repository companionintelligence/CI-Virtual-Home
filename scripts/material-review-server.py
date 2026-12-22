#!/usr/bin/env python3
"""Loopback-only site preview and durable shader-review notes."""
import argparse,json,os,tempfile,threading
from datetime import datetime,timezone
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit,unquote
root=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser();parser.add_argument('--site',default=str(root));parser.add_argument('--port',type=int,default=8938);parser.add_argument('--review',default=str(root/'reference/design/featured-surfaces-2026-12-20'));parser.add_argument('--mirror');args=parser.parse_args()
site=Path(args.site).resolve();review=Path(args.review).resolve();mirror=Path(args.mirror).resolve() if args.mirror else None
prefix='/reference/design/featured-surfaces-2026-12-20/';lock=threading.Lock()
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
  if url.startswith(prefix):
   target=(review/url[len(prefix):]).resolve()
   if target!=review and review not in target.parents:return str(review/'.missing')
   return str(target)
  return super().translate_path(path)
 def respond(self,status,obj):
  body=json.dumps(obj,ensure_ascii=False).encode();self.send_response(status);self.send_header('Content-Type','application/json; charset=utf-8');self.send_header('Content-Length',str(len(body)));self.end_headers();self.wfile.write(body)
 def do_GET(self):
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
