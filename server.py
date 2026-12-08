#!/usr/bin/env python3
import http.server
import json
import os
import socketserver

PORT = 8123
ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
SAVE_PATH = os.path.join(ROOT_DIR, "savegame.json")


class GameHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT_DIR, **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_GET(self):
        if self.path.split("?")[0] == "/api/save":
            if os.path.exists(SAVE_PATH):
                with open(SAVE_PATH, "r", encoding="utf-8") as f:
                    data = f.read()
            else:
                data = "{}"
            body = data.encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        super().do_GET()

    def do_POST(self):
        if self.path.split("?")[0] == "/api/save":
            length = int(self.headers.get("Content-Length", 0))
            raw = self.rfile.read(length).decode("utf-8")
            try:
                parsed = json.loads(raw)
                with open(SAVE_PATH, "w", encoding="utf-8") as f:
                    json.dump(parsed, f, indent=2)
                self.send_response(200)
                self.send_header("Content-Type", "application/json")
                self.end_headers()
                self.wfile.write(b'{"ok":true}')
            except Exception as exc:
                self.send_response(400)
                self.end_headers()
                self.wfile.write(str(exc).encode("utf-8"))
            return
        self.send_response(404)
        self.end_headers()


class ReusableTCPServer(socketserver.ThreadingMixIn, socketserver.TCPServer):
    allow_reuse_address = True


if __name__ == "__main__":
    with ReusableTCPServer(("", PORT), GameHandler) as httpd:
        print(f"Serving Cars Don't Crash 3D on http://localhost:{PORT} (disk saves: {SAVE_PATH})")
        httpd.serve_forever()
