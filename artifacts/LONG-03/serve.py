from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import sys
ROOT = sys.argv[1] if len(sys.argv) > 1 else "/tmp/bm-long03-dist"
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw): super().__init__(*a,directory=ROOT,**kw)
 def do_GET(self):
  if self.path.split('?')[0].startswith('/learn') or self.path=='/': self.path='/index.html'
  super().do_GET()
ThreadingHTTPServer(('127.0.0.1',5197),Handler).serve_forever()
