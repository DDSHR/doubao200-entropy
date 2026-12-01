import sys, os, json, tempfile
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
ROOT = os.path.abspath(sys.argv[2]); PORT = int(sys.argv[1]); LOG = os.environ.get('OPUS_LOG') or os.path.join(tempfile.gettempdir(), 'opus.log')
class H(SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=ROOT, **k)
    def log_message(self, *a): pass
    def do_GET(self):
        if self.path.startswith('/__log'):
            m = self.path.split('m=', 1)[1] if 'm=' in self.path else ''
            from urllib.parse import unquote
            with open(LOG, 'a') as f: f.write(unquote(m) + '\n')
            self.send_response(200); self.end_headers(); return
        super().do_GET()
    def do_POST(self):
        if self.path.startswith('/__save'):
            from urllib.parse import unquote, urlparse, parse_qs
            u = urlparse(self.path); q = parse_qs(u.query)
            p = unquote(q.get('path', [''])[0]); app = q.get('append', ['0'])[0] == '1'
            n = int(self.headers.get('Content-Length', 0)); b = self.rfile.read(n)
            dst = os.path.join(ROOT, p); os.makedirs(os.path.dirname(dst), exist_ok=True)
            with open(dst, 'ab' if app else 'wb') as f: f.write(b)
            self.send_response(204); self.send_header('Access-Control-Allow-Origin','*'); self.end_headers(); return
        self.send_response(404); self.end_headers()
ThreadingHTTPServer(('127.0.0.1', PORT), H).serve_forever()
