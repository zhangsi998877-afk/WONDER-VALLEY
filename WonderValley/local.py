"""Loopback-only Wonder Valley game and in-memory speech recognizer."""
import ctypes as ct
import json
import os
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import sys
import threading
import webbrowser
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parent
os.chdir(ROOT)
HOST = '127.0.0.1'
PORT = 18163
URL = f'http://{HOST}:{PORT}'
LOCK = threading.Lock()
ENGINE = None

class Speech:
    def __init__(self):
        dll_path = ROOT / 'engine'
        self.libs = os.add_dll_directory(str(dll_path))
        self.lib = ct.CDLL(str(dll_path / 'libvosk.dll'))
        def bind(name, result, *args):
            f = getattr(self.lib, 'vosk_' + name)
            f.restype, f.argtypes = result, list(args)
            return f
        ptr, string = ct.c_void_p, ct.c_char_p
        bind('set_log_level', None, ct.c_int)(-1)
        self.model = bind('model_new', ptr, string)(b'vosk-model-small-en-us-0.15')
        if not self.model:
            raise RuntimeError('Offline model not found')
        self.rec = bind('recognizer_new', ptr, ptr, ct.c_float)
        self.accept = bind('recognizer_accept_waveform', ct.c_int, ptr, string, ct.c_int)
        self.result = bind('recognizer_final_result', string, ptr)
        self.free = bind('recognizer_free', None, ptr)

    def transcribe(self, audio):
        rec = self.rec(self.model, 16000)
        if not rec:
            raise RuntimeError('Recognizer unavailable')
        try:
            if self.accept(rec, audio, len(audio)) < 0:
                raise ValueError('Invalid audio')
            return json.loads(self.result(rec))['text']
        finally:
            self.free(rec)

class Handler(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def setup(self):
        super().setup()
        self.connection.settimeout(13)

    def send(self, code, body=b'', mime='text/plain'):
        self.send_response(code)
        self.send_header('Content-Type', mime)
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Frame-Options', 'DENY')
        self.send_header('Permissions-Policy', 'microphone=(self), camera=()')
        self.send_header('Content-Security-Policy', "default-src 'none'; script-src 'unsafe-inline' blob:; worker-src blob:; style-src 'unsafe-inline'; connect-src 'self'; img-src data:; media-src data:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.headers.get('Host') != f'{HOST}:{PORT}':
            return self.send(403)
        if self.path in ('/', '/index.html'):
            return self.send(200, (ROOT / 'index.html').read_bytes(), 'text/html; charset=utf-8')
        if self.path == '/status':
            return self.send(200, b'WonderValley-1')
        self.send(204 if self.path == '/favicon.ico' else 404)

    def do_POST(self):
        global ENGINE
        if (self.path != '/listen' or self.headers.get('Host') != f'{HOST}:{PORT}'
            or self.headers.get('Origin') != URL or self.headers.get('Content-Type') != 'application/octet-stream'):
            return self.send(403)
        length = self.headers.get('Content-Length', '')
        if not length.isdigit() or not 0 <= int(length) <= 330000 or int(length) % 2:
            return self.send(400)
        audio = self.rfile.read(int(length))
        try:
            with LOCK:
                if not ENGINE:
                    ENGINE = Speech()
                text = ENGINE.transcribe(audio) if len(audio) > 4096 else ''
        except Exception:
            return self.send(503)
        self.send(200, json.dumps({'text': text}).encode(), 'application/json')

if __name__ == '__main__':
    try:
        server = ThreadingHTTPServer((HOST, PORT), Handler)
    except OSError:
        with urlopen(URL + '/status', timeout=2) as r:
            if r.read(32) != b'WonderValley-1':
                raise RuntimeError('Port 18163 unavailable')
        if '--test' not in sys.argv:
            webbrowser.open(URL)
        sys.exit(0)
    print('Wonder Valley  |  ' + URL + '  |  Ctrl+C to stop', flush=True)
    if '--test' not in sys.argv:
        webbrowser.open(URL)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


